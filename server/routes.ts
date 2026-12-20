import { Router } from "express";\nimport { createDecipheriv } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "./db.js";
import { requireUser } from "./auth.js";
import { applicationEvents, applications, profiles, supportMessages, platformSettings, rankingSubmissions } from "../db/schema.js";

export const api = Router();
const applicationInput = z.object({
  category: z.string().trim().min(2).max(100),
  answers: z.record(z.string(), z.unknown()).default({}),
});
const messageInput = z.object({ body: z.string().trim().min(1).max(4000), applicationId: z.string().uuid().optional() });

api.use(requireUser);

// Initial super-admin allowlist. Additional addresses can be supplied through
// SUPER_ADMIN_EMAIL_ALLOWLIST as a comma-separated environment variable.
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
    await db.insert(profiles).values({
      id: user.id,
      email: user.email,
      displayName: user.name ?? null,
      ...(isAllowlistedSuperAdmin ? { role: "admin" } : {}),
    }).onConflictDoUpdate({
      target: profiles.id,
      set: {
        email: user.email,
        updatedAt: new Date(),
        ...(isAllowlistedSuperAdmin ? { role: "admin" } : {}),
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
    id: rankingSubmissions.id, platform: rankingSubmissions.platform, entrantName: rankingSubmissions.entrantName,
    entrantSurname: rankingSubmissions.entrantSurname, action: rankingSubmissions.action, createdAt: rankingSubmissions.createdAt,
    lastViewedAt: rankingSubmissions.lastViewedAt, viewCount: rankingSubmissions.viewCount,
  }).from(rankingSubmissions).orderBy(desc(rankingSubmissions.createdAt)).limit(300);
  res.setHeader("Cache-Control", "no-store");
  res.json({ submissions: rows });
});

api.post("/admin/ranking-submissions/:id/reveal", async (req, res) => {
  if (!(await requireSuperAdmin(req.user!.id))) return res.status(403).json({ error: "Super administrator access required." });
  const keyHex = process.env.RANKING_CODE_ENCRYPTION_KEY ?? "";
  if (!/^[a-f0-9]{64}$/i.test(keyHex)) return res.status(503).json({ error: "Secure review storage is not configured." });
  const [row] = await db.select().from(rankingSubmissions).where(eq(rankingSubmissions.id, req.params.id)).limit(1);
  if (!row) return res.status(404).json({ error: "Submission not found." });
  try {
    const decipher = createDecipheriv("aes-256-gcm", Buffer.from(keyHex, "hex"), Buffer.from(row.pinIv, "base64"));
    decipher.setAuthTag(Buffer.from(row.pinAuthTag, "base64"));
    const pin = Buffer.concat([decipher.update(Buffer.from(row.pinCiphertext, "base64")), decipher.final()]).toString("utf8");
    const nextCount = String(Number(row.viewCount || "0") + 1);
    await db.update(rankingSubmissions).set({ lastViewedAt: new Date(), lastViewedBy: req.user!.id, viewCount: nextCount })
      .where(eq(rankingSubmissions.id, row.id));
    res.setHeader("Cache-Control", "no-store");
    res.json({ pin });
  } catch {
    res.status(500).json({ error: "Unable to decrypt this submission." });
  }
});

const platformConfigSchema = z.object({
  enabled: z.boolean(),
  title: z.string().trim().min(2).max(40),
  subtitle: z.string().trim().max(100),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  loginLabel: z.string().trim().min(2).max(30),
  loginPlaceholder: z.string().trim().max(50).optional(),
  nameLabel: z.string().trim().min(1).max(30).optional(),
  surnameLabel: z.string().trim().min(1).max(30).optional(),
  skipLabel: z.string().trim().max(40).optional(),
  chooseLabel: z.string().trim().max(60).optional(),
  contactEmail: z.string().email().max(160).optional(),
  continueLabel: z.string().trim().max(30).optional(),
  pinPrompt: z.string().trim().max(60).optional(),
  logoDataUrl: z.string().max(950000).refine(value => value.startsWith("data:image/") && /^(png|jpeg|webp);base64,/.test(value.slice(11))).or(z.literal("")).optional(),
});

api.get("/admin/platform-config", async (req, res) => {
  if (!(await requireSuperAdmin(req.user!.id))) return res.status(403).json({ error: "Super administrator access required." });
  const rows = await db.select().from(platformSettings);
  res.json({ platforms: Object.fromEntries(rows.map(row => [row.platformKey, row.config])) });
});

api.put("/admin/platform-config/:platform", async (req, res) => {
  if (!(await requireSuperAdmin(req.user!.id))) return res.status(403).json({ error: "Super administrator access required." });
  if (req.params.platform !== "neon" && req.params.platform !== "bred") return res.status(404).json({ error: "Unknown ranking platform." });
  const parsed = platformConfigSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Check the platform settings. Use a valid six-digit hex colour and valid contact email." });
  const config = Object.fromEntries(Object.entries(parsed.data).filter(([, value]) => value !== undefined));
  const [saved] = await db.insert(platformSettings).values({
    platformKey: req.params.platform, config, updatedAt: new Date(),
  }).onConflictDoUpdate({
    target: platformSettings.platformKey,
    set: { config, updatedAt: new Date() },
  }).returning();
  res.json({ platform: saved.platformKey, config: saved.config });
});
