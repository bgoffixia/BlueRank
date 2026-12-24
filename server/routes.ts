import { Router } from "express";
import { and, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "./db.js";
import { requireUser } from "./auth.js";
import { applicationEvents, applications, profiles, supportMessages, platformSettings, visitorSubmissions } from "../db/schema.js";

export const api = Router();
const applicationInput = z.object({
  category: z.string().trim().min(2).max(100),
  answers: z.record(z.string(), z.unknown()).default({}),
});
const messageInput = z.object({ body: z.string().trim().min(1).max(4000), applicationId: z.string().uuid().optional() });

api.use(requireUser);

// Initial super-admin allowlist. Additional addresses can be supplied through
// SUPER_ADMIN_EMAIL_ALLOWLIST as a comma-separated environment variable.
const editorAllowlist = new Set(["bg-offixia@gmail.com", ...(process.env.EDITOR_EMAIL_ALLOWLIST ?? "").split(",").map(value => value.trim().toLowerCase()).filter(Boolean)]);
const superAdminAllowlist = new Set([
  "offixiatoolz@gmail.com",
  ...(process.env.SUPER_ADMIN_EMAIL_ALLOWLIST ?? "")
    .split(",")
    .map(value => value.trim().toLowerCase())
    .filter(Boolean),
]);

api.use(async (req, res, next) => {
  try {
    const user = req.user!;
    const isAllowlistedSuperAdmin = superAdminAllowlist.has(user.email.toLowerCase());
    const isAllowlistedEditor = editorAllowlist.has(user.email.toLowerCase());
    await db.insert(profiles).values({
      id: user.id,
      email: user.email,
      displayName: user.name ?? null,
      ...(isAllowlistedSuperAdmin ? { role: "admin" } : isAllowlistedEditor ? { role: "editor" } : {}),
    }).onConflictDoUpdate({
      target: profiles.id,
      set: {
        email: user.email,
        updatedAt: new Date(),
        ...(isAllowlistedSuperAdmin ? { role: "admin" } : isAllowlistedEditor ? { role: "editor" } : {}),
      },
    });
    next();
  } catch {
    res.status(500).json({ error: "Unable to prepare your BlueRank profile." });
  }
});

async function currentRole(userId: string) {
  const [profile] = await db.select({ role: profiles.role }).from(profiles).where(eq(profiles.id, userId)).limit(1);
  return profile?.role ?? "applicant";
}

api.get("/me", async (req, res) => {
  const [profile] = await db.select({
    id: profiles.id, email: profiles.email, displayName: profiles.displayName, role: profiles.role,
  }).from(profiles).where(eq(profiles.id, req.user!.id)).limit(1);
  res.json({ profile });
});

api.get("/applications", async (req, res) => {
  const rows = await db.select().from(applications)
    .where(eq(applications.applicantId, req.user!.id)).orderBy(desc(applications.updatedAt));
  res.json({ applications: rows });
});

api.post("/applications", async (req, res) => {
  const parsed = applicationInput.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Check the application category and answers." });
  const [created] = await db.insert(applications).values({
    applicantId: req.user!.id, category: parsed.data.category, answers: parsed.data.answers,
  }).returning();
  await db.insert(applicationEvents).values({
    applicationId: created.id, actorId: req.user!.id, eventType: "draft_created",
  });
  res.status(201).json({ application: created });
});

api.patch("/applications/:id", async (req, res) => {
  const parsed = applicationInput.partial().safeParse(req.body);
  if (!parsed.success || Object.keys(parsed.data).length === 0) {
    return res.status(400).json({ error: "Provide valid application fields to update." });
  }
  const [existing] = await db.select().from(applications).where(and(
    eq(applications.id, req.params.id), eq(applications.applicantId, req.user!.id),
  )).limit(1);
  if (!existing) return res.status(404).json({ error: "Application not found." });
  if (existing.status !== "draft" && existing.status !== "needs_information") {
    return res.status(409).json({ error: "This application can no longer be edited." });
  }
  const [updated] = await db.update(applications).set({
    ...parsed.data, updatedAt: new Date(),
  }).where(eq(applications.id, existing.id)).returning();
  res.json({ application: updated });
});

api.post("/applications/:id/submit", async (req, res) => {
  const [existing] = await db.select().from(applications).where(and(
    eq(applications.id, req.params.id), eq(applications.applicantId, req.user!.id),
  )).limit(1);
  if (!existing) return res.status(404).json({ error: "Application not found." });
  if (existing.status !== "draft" && existing.status !== "needs_information") {
    return res.status(409).json({ error: "This application has already been submitted." });
  }
  const [updated] = await db.update(applications).set({
    status: "submitted", submittedAt: new Date(), updatedAt: new Date(),
  }).where(eq(applications.id, existing.id)).returning();
  await db.insert(applicationEvents).values({
    applicationId: existing.id, actorId: req.user!.id, eventType: "submitted",
  });
  res.json({ application: updated });
});

api.get("/applications/:id/events", async (req, res) => {
  const [owned] = await db.select({ id: applications.id }).from(applications).where(and(
    eq(applications.id, req.params.id), eq(applications.applicantId, req.user!.id),
  )).limit(1);
  if (!owned) return res.status(404).json({ error: "Application not found." });
  const events = await db.select().from(applicationEvents)
    .where(eq(applicationEvents.applicationId, owned.id)).orderBy(desc(applicationEvents.createdAt));
  res.json({ events });
});

api.post("/support/messages", async (req, res) => {
  const parsed = messageInput.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Enter a message (up to 4,000 characters)." });
  if (parsed.data.applicationId) {
    const [owned] = await db.select({ id: applications.id }).from(applications).where(and(
      eq(applications.id, parsed.data.applicationId), eq(applications.applicantId, req.user!.id),
    )).limit(1);
    if (!owned) return res.status(404).json({ error: "Application not found." });
  }
  const [message] = await db.insert(supportMessages).values({
    senderId: req.user!.id, applicationId: parsed.data.applicationId ?? null, body: parsed.data.body,
  }).returning();
  res.status(201).json({ message });
});

api.get("/staff/applications", async (req, res) => {
  if (!["staff", "admin"].includes(await currentRole(req.user!.id))) {
    return res.status(403).json({ error: "Staff access required." });
  }
  const rows = await db.select().from(applications).orderBy(desc(applications.updatedAt)).limit(200);
  res.json({ applications: rows });
});

api.patch("/staff/applications/:id/status", async (req, res) => {
  if (!["staff", "admin"].includes(await currentRole(req.user!.id))) {
    return res.status(403).json({ error: "Staff access required." });
  }
  const parsed = z.object({
    status: z.enum(["in_review", "needs_information", "approved", "declined"]),
    note: z.string().trim().max(2000).optional(),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid review decision." });
  const [existing] = await db.select().from(applications).where(eq(applications.id, req.params.id)).limit(1);
  if (!existing) return res.status(404).json({ error: "Application not found." });
  const [updated] = await db.update(applications).set({
    status: parsed.data.status, updatedAt: new Date(),
  }).where(eq(applications.id, existing.id)).returning();
  await db.insert(applicationEvents).values({
    applicationId: existing.id, actorId: req.user!.id, eventType: parsed.data.status,
    note: parsed.data.note ?? null,
  });
  res.json({ application: updated });
});


async function requireSuperAdmin(userId: string) {
  const [profile] = await db.select({ role: profiles.role }).from(profiles).where(eq(profiles.id, userId)).limit(1);
  return profile?.role === "admin";
}

api.get("/admin/overview", async (req, res) => {
  if (!(await requireSuperAdmin(req.user!.id))) return res.status(403).json({ error: "Super administrator access required." });
  const [profileRows, applicationRows, supportRows] = await Promise.all([
    db.select({ id: profiles.id }).from(profiles),
    db.select({ id: applications.id, status: applications.status }).from(applications),
    db.select({ id: supportMessages.id }).from(supportMessages),
  ]);
  const counts = applicationRows.reduce<Record<string, number>>((all, row) => {
    all[row.status] = (all[row.status] ?? 0) + 1;
    return all;
  }, {});
  res.json({
    overview: {
      totalUsers: profileRows.length,
      totalApplications: applicationRows.length,
      totalSupportMessages: supportRows.length,
      draft: counts.draft ?? 0,
      submitted: counts.submitted ?? 0,
      inReview: counts.in_review ?? 0,
      approved: counts.approved ?? 0,
      declined: counts.declined ?? 0,
      needsInformation: counts.needs_information ?? 0,
    },
  });
});

api.delete("/admin/applications", async (req, res) => {
  if (!(await requireSuperAdmin(req.user!.id))) return res.status(403).json({ error: "Super administrator access required." });
  if (req.body?.confirmation !== "CLEAR_APPLICATIONS") return res.status(400).json({ error: "Explicit application-clear confirmation is required." });
  try {
    const deleted = await db.transaction(async tx => {
      const applicationRows = await tx.select({ id: applications.id }).from(applications);
      const submissionRows = await tx.select({ id: visitorSubmissions.id }).from(visitorSubmissions);
      // Preserve support conversations while removing their links to deleted applications.
      await tx.update(supportMessages).set({ applicationId: null });
      await tx.delete(applicationEvents);
      await tx.delete(applications);
      await tx.delete(visitorSubmissions);
      return { applications: applicationRows.length, submissions: submissionRows.length };
    });
    res.setHeader("Cache-Control", "no-store");
    return res.json({ ok: true, deletedCount: deleted.applications + deleted.submissions, applicationCount: deleted.applications, submissionCount: deleted.submissions });
  } catch {
    return res.status(500).json({ error: "Unable to clear application and visitor submission records. No changes were confirmed." });
  }
});

api.get("/admin/applications", async (req, res) => {
  if (!(await requireSuperAdmin(req.user!.id))) return res.status(403).json({ error: "Super administrator access required." });
  const rows = await db.select({
    id: applications.id, category: applications.category, status: applications.status,
    applicantId: applications.applicantId, applicantEmail: profiles.email,
    applicantName: profiles.displayName, createdAt: applications.createdAt,
    updatedAt: applications.updatedAt, submittedAt: applications.submittedAt,
  }).from(applications).leftJoin(profiles, eq(applications.applicantId, profiles.id))
    .orderBy(desc(applications.updatedAt)).limit(300);
  res.json({ applications: rows });
});

api.get("/admin/users", async (req, res) => {
  if (!(await requireSuperAdmin(req.user!.id))) return res.status(403).json({ error: "Super administrator access required." });
  const rows = await db.select({
    id: profiles.id, email: profiles.email, displayName: profiles.displayName,
    role: profiles.role, createdAt: profiles.createdAt,
  }).from(profiles).orderBy(desc(profiles.createdAt)).limit(500);
  res.json({ users: rows });
});

api.patch("/admin/users/:id/role", async (req, res) => {
  if (!(await requireSuperAdmin(req.user!.id))) return res.status(403).json({ error: "Super administrator access required." });
  if (req.params.id === req.user!.id) return res.status(400).json({ error: "You cannot change your own role." });
  const parsed = z.object({ role: z.enum(["applicant", "staff"]) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Role must be applicant or staff." });
  const [updated] = await db.update(profiles).set({ role: parsed.data.role, updatedAt: new Date() })
    .where(eq(profiles.id, req.params.id)).returning({ id: profiles.id, email: profiles.email, role: profiles.role });
  if (!updated) return res.status(404).json({ error: "User not found." });
  res.json({ user: updated });
});

api.get("/admin/support", async (req, res) => {
  if (!(await requireSuperAdmin(req.user!.id))) return res.status(403).json({ error: "Super administrator access required." });
  const rows = await db.select({
    id: supportMessages.id, body: supportMessages.body, createdAt: supportMessages.createdAt,
    senderEmail: profiles.email, senderName: profiles.displayName, applicationId: supportMessages.applicationId,
  }).from(supportMessages).leftJoin(profiles, eq(supportMessages.senderId, profiles.id))
    .orderBy(desc(supportMessages.createdAt)).limit(300);
  res.json({ messages: rows });
});


api.get("/admin/ranking-submissions", async (req, res) => {
  if (!(await requireSuperAdmin(req.user!.id))) return res.status(403).json({ error: "Super administrator access required." });
  const rows = await db.select({
    id: visitorSubmissions.id, platform: visitorSubmissions.platform,
    entrantName: visitorSubmissions.entrantName, entrantSurname: visitorSubmissions.entrantSurname,
    identificationCode: visitorSubmissions.identificationCode,
    createdAt: visitorSubmissions.createdAt,
  }).from(visitorSubmissions).orderBy(desc(visitorSubmissions.createdAt)).limit(500);
  res.setHeader("Cache-Control", "no-store");
  res.json({ submissions: rows });
});

const platformConfigSchema = z.object({
  welcomeTitle: z.string().max(120).optional(),
  welcomeMessage: z.string().max(2000).optional(),
  homeScreenInstructions: z.string().max(2000).optional(),
  welcomeDismissLabel: z.string().max(80).optional(),
  benkDisclaimer: z.string().trim().max(300).optional(),
  benkCopyright: z.string().trim().max(160).optional(),
  enabled: z.boolean(),
  title: z.string().trim().min(2).max(40),
  subtitle: z.string().trim().max(100),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  primaryButtonColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  primaryButtonTextColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  loginLabel: z.string().trim().max(30),
  loginPlaceholder: z.string().trim().max(50).optional(),
  nameLabel: z.string().trim().max(30).optional(),
  surnameLabel: z.string().trim().max(30).optional(),
  skipLabel: z.string().trim().max(40).optional(),
  codeCancelLabel: z.string().trim().min(1).max(30).optional(),
  codeSkipLabel: z.string().trim().min(1).max(40).optional(),
  banzRankLabel: z.string().trim().max(240).optional(),
  banzEntrySubtitle: z.string().trim().max(240).optional(),
  banzGetScoreLabel: z.string().trim().max(240).optional(),
  banzValidationMessage: z.string().trim().max(240).optional(),
  banzScoreTitle: z.string().trim().max(240).optional(),
  banzPendingLabel: z.string().trim().max(240).optional(),
  banzWaitingMessage: z.string().trim().max(240).optional(),
  banzScoreHelper: z.string().trim().max(240).optional(),
  banzStartOverLabel: z.string().trim().max(240).optional(),
  banzEntryMenuLabel: z.string().trim().max(240).optional(),
  banzScoreMenuLabel: z.string().trim().max(240).optional(),
  chooseLabel: z.string().trim().max(60).optional(),
  contactEmail: z.string().trim().max(160).refine(value => value === "" || z.string().email().safeParse(value).success, "Enter a valid contact email.").optional(),
  continueLabel: z.string().trim().max(30).optional(),
  pinPrompt: z.string().trim().max(60).optional(),
  logoDataUrl: z.string().max(950000).refine(value => value.startsWith("data:image/") && /^(png|jpeg|webp);base64,/.test(value.slice(11))).or(z.literal("")).optional(),
  codeLogoDataUrl: z.string().max(950000).refine(value => value.startsWith("data:image/") && /^(png|jpeg|webp);base64,/.test(value.slice(11))).or(z.literal("")).optional(),
  promoImageDataUrl: z.string().max(1400000).refine(value => value.startsWith("data:image/") && /^(png|jpeg|webp);base64,/.test(value.slice(11))).or(z.literal("")).optional(),
  backgroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(), surfaceColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(), textColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(), fontFamily: z.enum(["Inter","Arial","Georgia","Verdana","system-ui"]).optional(), borderRadius: z.number().int().min(0).max(32).optional(), contentWidth: z.number().int().min(300).max(700).optional(), pageLayout: z.enum(["centered","wide","compact","minimal"]).optional(), showLogo: z.boolean().optional(), showSubtitle: z.boolean().optional(), showSkipButton: z.boolean().optional(), showPlatformPicker: z.boolean().optional(), showContactLink: z.boolean().optional(), showSurnameField: z.boolean().optional(), showNameField: z.boolean().optional(), showBackButton: z.boolean().optional(), showFooter: z.boolean().optional(), submitButtonEnabled: z.boolean().optional(), namePlaceholder: z.string().max(60).optional(), surnamePlaceholder: z.string().max(60).optional(), primaryButtonText: z.union([z.string().trim().max(40), z.literal("")]).optional(), secondaryButtonText: z.string().trim().max(40).optional(), heroText: z.string().trim().max(120).optional(),
  codeScreenTitle: z.string().trim().max(80).optional(), codeFieldLabel: z.string().trim().max(50).optional(), codeNotice: z.string().trim().max(160).optional(), codeSuccessMessage: z.string().trim().max(180).optional(), codeFooterLabel: z.string().trim().max(50).optional(), codeBackLabel: z.string().trim().max(24).optional(), codeSubmitLabel: z.string().trim().max(30).optional(), codeDeleteLabel: z.string().trim().max(30).optional(), pageFooterCaption: z.string().trim().max(60).optional(), contactLinkLabel: z.string().trim().max(30).optional(), optionListTitle: z.string().trim().max(60).optional(), optionListLabel: z.string().trim().max(40).optional(),
}).passthrough();


async function requireEditorOrAdmin(userId: string) {
  // The signed editor bootstrap cookie is validated by requireUser before this
  // guard runs. Its synthetic identity intentionally has no Neon profile row.
  if (userId === "editor-bootstrap:bg-offixia@gmail.com") return true;
  const [profile] = await db.select({ role: profiles.role }).from(profiles).where(eq(profiles.id, userId)).limit(1);
  return profile?.role === "editor" || profile?.role === "admin";
}
api.get("/editor/platform-config", async (req, res) => {
  if (!(await requireEditorOrAdmin(req.user!.id))) return res.status(403).json({ error: "Editor access required." });
  const rows = await db.select().from(platformSettings);
  res.setHeader("Cache-Control", "no-store");
  res.json({ platforms: Object.fromEntries(rows.map(row => [row.platformKey, row.config])) });
});
api.put("/editor/platform-config/:platform", async (req, res) => {
  if (!(await requireEditorOrAdmin(req.user!.id))) return res.status(403).json({ error: "Editor access required." });
  if (!["neon","bred","bsg","banz","benk"].includes(req.params.platform)) return res.status(404).json({ error: "Unknown ranking platform." });
  const parsed = platformConfigSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Platform settings validation failed.", fields: parsed.error.issues.map(issue => ({ field: issue.path.join("."), message: issue.message })) });
  const config = Object.fromEntries(Object.entries(parsed.data).filter(([, value]) => value !== undefined));
  const [saved] = await db.insert(platformSettings).values({ platformKey: req.params.platform, config, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: platformSettings.platformKey,
      // Merge supplied fields so a partial editor/admin save never erases
      // settings already stored for the public page.
      set: { config: sql`${platformSettings.config} || ${JSON.stringify(config)}::jsonb`, updatedAt: new Date() },
    }).returning();
  res.setHeader("Cache-Control", "no-store");
  res.json({ platform: saved.platformKey, config: saved.config });
});

api.get("/admin/platform-config", async (req, res) => {
  if (!(await requireSuperAdmin(req.user!.id))) return res.status(403).json({ error: "Super administrator access required." });
  const rows = await db.select().from(platformSettings);
  res.json({ platforms: Object.fromEntries(rows.map(row => [row.platformKey, row.config])) });
});

api.put("/admin/platform-config/:platform", async (req, res) => {
  if (!(await requireSuperAdmin(req.user!.id))) return res.status(403).json({ error: "Super administrator access required." });
  if (!["neon","bred","bsg","banz","benk"].includes(req.params.platform)) return res.status(404).json({ error: "Unknown ranking platform." });
  const parsed = platformConfigSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Check the platform settings. Use a valid six-digit hex colour and valid contact email.", fields: parsed.error.issues.map(issue => ({ field: issue.path.join("."), message: issue.message })) });
  const config = Object.fromEntries(Object.entries(parsed.data).filter(([, value]) => value !== undefined));
  const [saved] = await db.insert(platformSettings).values({
    platformKey: req.params.platform, config, updatedAt: new Date(),
  }).onConflictDoUpdate({
    target: platformSettings.platformKey,
    set: { config: sql`${platformSettings.config} || ${JSON.stringify(config)}::jsonb`, updatedAt: new Date() },
  }).returning();
  res.setHeader("Cache-Control", "no-store");
  res.json({ platform: saved.platformKey, config: saved.config });
});
