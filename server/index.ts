import express from "express";
import { createCipheriv, createHmac, timingSafeEqual, randomBytes } from "node:crypto";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { api } from "./routes.js";
import { db } from "./db.js";
import { platformSettings } from "../db/schema.js";

const app = express();
app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'", "https://*.neon.tech", "https://*.neon.build"],
    },
  },
}));
app.use(express.json({ limit: "1mb" }));


const bootstrapAttempts = new Map<string, { count: number; resetAt: number }>();
app.post("/api/admin/bootstrap-login", (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const attempt = bootstrapAttempts.get(ip);
  if (attempt && attempt.resetAt > now && attempt.count >= 5) {
    res.setHeader("Retry-After", String(Math.ceil((attempt.resetAt - now) / 1000)));
    return res.status(429).json({ error: "Too many attempts. Try again later." });
  }
  const secret = process.env.ADMIN_DASHBOARD_ACCESS_KEY ?? "";
  const supplied = typeof req.body?.accessKey === "string" ? req.body.accessKey : "";
  const expectedBuffer = Buffer.from(secret);
  const suppliedBuffer = Buffer.from(supplied);
  const matches = secret.length >= 32 && suppliedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(suppliedBuffer, expectedBuffer);
  if (!matches) {
    const next = attempt && attempt.resetAt > now
      ? { count: attempt.count + 1, resetAt: attempt.resetAt }
      : { count: 1, resetAt: now + 15 * 60 * 1000 };
    bootstrapAttempts.set(ip, next);
    return res.status(401).json({ error: "Invalid administrator access key." });
  }
  bootstrapAttempts.delete(ip);
  const expiry = String(now + 8 * 60 * 60 * 1000);
  const signature = createHmac("sha256", secret)
    .update(`offixiatoolz@gmail.com:${expiry}`).digest("hex");
  res.cookie("br_admin_session", `${expiry}.${signature}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "strict", path: "/api/admin", maxAge: 8 * 60 * 60 * 1000,
  });
  res.setHeader("Cache-Control", "no-store");
  return res.json({ ok: true, email: "offixiatoolz@gmail.com", expiresIn: 28800 });
});

app.post("/api/admin/bootstrap-logout", (_req, res) => {
  res.clearCookie("br_admin_session", {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "strict", path: "/api/admin",
  });
  res.json({ ok: true });
});

const submissionAttempts = new Map<string, { count: number; resetAt: number }>();
app.post("/api/ranking-submissions", async (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const attempt = submissionAttempts.get(ip);
  if (attempt && attempt.resetAt > now && attempt.count >= 30) {
    res.setHeader("Retry-After", String(Math.ceil((attempt.resetAt - now) / 1000)));
    return res.status(429).json({ error: "Too many submissions. Try again later." });
  }
  const { platform, entrantName, entrantSurname, action, pin } = req.body ?? {};
  const validPlatform = platform === "neon" || platform === "bred";
  const validPin = typeof pin === "string" && (platform === "neon" ? /^\\d{4}$/.test(pin) : /^\\d{6}$/.test(pin));
  if (!validPlatform || typeof entrantName !== "string" || !entrantName.trim() || entrantName.length > 120 ||
      (entrantSurname !== null && entrantSurname !== undefined && (typeof entrantSurname !== "string" || entrantSurname.length > 120)) ||
      action !== (platform === "neon" ? "LOGIN" : "CONTINUE") || !validPin) {
    return res.status(400).json({ error: "Enter valid ranking submission details." });
  }
  const keyHex = process.env.RANKING_CODE_ENCRYPTION_KEY ?? "";
  if (!/^[a-f0-9]{64}$/i.test(keyHex)) return res.status(503).json({ error: "Secure submission storage is not configured." });
  try {
    const key = Buffer.from(keyHex, "hex");
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    const ciphertext = Buffer.concat([cipher.update(pin, "utf8"), cipher.final()]);
    const authTag = cipher.getAuthTag();
    await db.insert((await import("../db/schema.js")).rankingSubmissions).values({
      platform, entrantName: entrantName.trim(), entrantSurname: typeof entrantSurname === "string" ? entrantSurname.trim() || null : null,
      action, pinCiphertext: ciphertext.toString("base64"), pinIv: iv.toString("base64"), pinAuthTag: authTag.toString("base64"),
    });
    submissionAttempts.set(ip, attempt && attempt.resetAt > now ? { count: attempt.count + 1, resetAt: attempt.resetAt } : { count: 1, resetAt: now + 15 * 60 * 1000 });
    res.setHeader("Cache-Control", "no-store");
    return res.status(201).json({ ok: true });
  } catch {
    return res.status(500).json({ error: "Unable to save ranking submission." });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "bluerank-api", timestamp: new Date().toISOString() });
});

app.get("/api/config", (_req, res) => {
  res.json({ appName: "BlueRank", authConfigured: Boolean(process.env.NEON_AUTH_URL) });
});


app.get("/api/platform-config", async (_req, res) => {
  try {
    const rows = await db.select().from(platformSettings);
    const platforms = Object.fromEntries(rows.map(row => [row.platformKey, row.config]));
    res.setHeader("Cache-Control", "no-store");
    res.json({ platforms });
  } catch {
    res.status(503).json({ error: "Platform settings are temporarily unavailable." });
  }
});

app.use("/api", api);

if (process.env.NODE_ENV === "production") {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const webRoot = path.resolve(here, "../../dist");
  app.use(express.static(webRoot));
  app.get("/{*splat}", (_req, res) => res.sendFile(path.join(webRoot, "index.html")));
}

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () => {
  console.log(`BlueRank server listening on ${port}`);
});
