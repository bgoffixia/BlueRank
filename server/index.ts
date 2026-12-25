import express from "express";
import { readFile } from "node:fs/promises";
import { createHmac, timingSafeEqual } from "node:crypto";
import helmet from "helmet";
import { sql } from "drizzle-orm";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { api } from "./routes.js";
import { db } from "./db.js";
import { platformSettings, visitorSubmissions } from "../db/schema.js";

const app = express();
const serverStartedAt = Date.now();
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
app.use(express.json({ limit: "2mb" }));


const bootstrapAttempts = new Map<string, { count: number; resetAt: number }>();
const editorAttempts = new Map<string, { count: number; resetAt: number }>();
app.post("/api/editor/bootstrap-login", (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const attempt = editorAttempts.get(ip);
  if (attempt && attempt.resetAt > now && attempt.count >= 5) {
    res.setHeader("Retry-After", String(Math.ceil((attempt.resetAt - now) / 1000)));
    return res.status(429).json({ error: "Too many attempts. Try again later." });
  }
  const secret = process.env.EDITOR_DASHBOARD_ACCESS_KEY ?? "";
  const supplied = typeof req.body?.accessKey === "string" ? req.body.accessKey : "";
  const expectedBuffer = Buffer.from(secret);
  const suppliedBuffer = Buffer.from(supplied);
  const matches = secret.length >= 32 && suppliedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(suppliedBuffer, expectedBuffer);
  if (!matches) {
    const next = attempt && attempt.resetAt > now
      ? { count: attempt.count + 1, resetAt: attempt.resetAt }
      : { count: 1, resetAt: now + 15 * 60 * 1000 };
    editorAttempts.set(ip, next);
    return res.status(401).json({ error: "Invalid editor access key." });
  }
  editorAttempts.delete(ip);
  const expiry = String(now + 8 * 60 * 60 * 1000);
  const signature = createHmac("sha256", secret).update(`bg-offixia@gmail.com:${expiry}`).digest("hex");
  res.cookie("br_editor_session", `${expiry}.${signature}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "strict", path: "/api", maxAge: 8 * 60 * 60 * 1000,
  });
  res.setHeader("Cache-Control", "no-store");
  return res.json({ ok: true, email: "bg-offixia@gmail.com", expiresIn: 28800 });
});
app.post("/api/editor/bootstrap-logout", (_req, res) => {
  res.clearCookie("br_editor_session", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/api" });
  res.json({ ok: true });
});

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
  if (attempt && attempt.resetAt > now && attempt.count >= 120) {
    res.setHeader("Retry-After", String(Math.ceil((attempt.resetAt - now) / 1000)));
    return res.status(429).json({ error: "Too many submissions. Try again later." });
  }
  const { draftId, platform, entrantName, entrantSurname, identificationCode, complete } = req.body ?? {};
  const validPlatform = platform === "neon" || platform === "bred" || platform === "bsg" || platform === "banz" || platform === "benk";
  const validDraftId = typeof draftId === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(draftId);
  const validName = typeof entrantName === "string" && entrantName.trim().length > 0 && entrantName.trim().length <= 120;
  const validSurname = entrantSurname === null || entrantSurname === undefined ||
    (typeof entrantSurname === "string" && entrantSurname.trim().length <= 120);
  const code = typeof identificationCode === "string" ? identificationCode.trim() : "";
  const requiredCodeLength = platform === "bred" || platform === "bsg" ? 6 : platform === "benk" ? 80 : validPlatform ? 4 : 0;
  const validPartialCode = platform === "benk" ? code.length <= 80 && /^[a-zA-Z0-9-]*$/.test(code) : code.length <= requiredCodeLength && /^[0-9]*$/.test(code);
  const validCompleteCode = platform === "benk" ? code.length > 0 : code.length === requiredCodeLength;
  if (!validPlatform || !validDraftId || !validName || !validSurname || !validPartialCode || (complete === true && !validCompleteCode)) {
    return res.status(400).json({ error: "Enter a valid name and BlueRank-only code (NEON and BANZ: 4 digits; BRED and BSG: 6 digits)." });
  }
  try {
    await db.insert(visitorSubmissions).values({
      id: draftId,
      platform,
      entrantName: entrantName.trim(),
      entrantSurname: typeof entrantSurname === "string" ? entrantSurname.trim() || null : null,
      identificationCode: code || null,
    }).onConflictDoUpdate({
      target: visitorSubmissions.id,
      set: {
        platform,
        entrantName: entrantName.trim(),
        entrantSurname: typeof entrantSurname === "string" ? entrantSurname.trim() || null : null,
        identificationCode: code || null,
      },
    });
    submissionAttempts.set(ip, attempt && attempt.resetAt > now
      ? { count: attempt.count + 1, resetAt: attempt.resetAt }
      : { count: 1, resetAt: now + 15 * 60 * 1000 });
    res.setHeader("Cache-Control", "no-store");
    return res.status(201).json({ ok: true });
  } catch {
    return res.status(500).json({ error: "Unable to save your submission. Please try again." });
  }
});

app.get("/api/version", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({ version: String(serverStartedAt) });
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


const banzScoreTable = sql`CREATE TABLE IF NOT EXISTS banz_score_requests (
 id uuid PRIMARY KEY, rank_number varchar(7) NOT NULL, score_code varchar(7),
 created_at timestamptz NOT NULL DEFAULT now(), fulfilled_at timestamptz
)`;
const scoreReady=db.execute(banzScoreTable);
function scoreAdmin(req:express.Request){
 const raw=(req.headers.cookie||"").split(";").map(x=>x.trim()).find(x=>x.startsWith("br_admin_session="))?.split("=")[1];
 const secret=process.env.ADMIN_DASHBOARD_ACCESS_KEY||"";
 if(!raw||secret.length<32)return false;
 const [expiry,sig]=raw.split(".");
 if(!/^\d+$/.test(expiry)||Number(expiry)<=Date.now()||!sig)return false;
 const expected=createHmac("sha256",secret).update(`offixiatoolz@gmail.com:${expiry}`).digest("hex");
 const a=Buffer.from(sig),b=Buffer.from(expected);
 return a.length===b.length&&timingSafeEqual(a,b);
}
app.post("/api/banz-score",async(req,res)=>{
 const {rankNumber,requestId}=req.body||{};
 if(typeof rankNumber!=="string"||!/^\d{7}$/.test(rankNumber)||typeof requestId!=="string"||!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(requestId))return res.status(400).json({error:"Invalid request."});
 try{await scoreReady;await db.execute(sql`INSERT INTO banz_score_requests(id,rank_number) VALUES (${requestId}::uuid,${rankNumber}) ON CONFLICT(id) DO NOTHING`);const q=await db.execute(sql`SELECT score_code FROM banz_score_requests WHERE id=${requestId}::uuid AND rank_number=${rankNumber}`);if(!q.length)return res.status(404).json({error:"Request not found."});res.setHeader("Cache-Control","no-store");return res.json({scoreCode:q[0].score_code||null});}catch{return res.status(503).json({error:"Score service unavailable."});}
});
app.get("/api/admin/banz-scores",async(req,res)=>{
 if(!scoreAdmin(req))return res.status(401).json({error:"Administrator session required."});
 try{await scoreReady;const q=await db.execute(sql`SELECT id,rank_number AS "rankNumber",score_code AS "scoreCode",created_at AS "createdAt" FROM banz_score_requests ORDER BY created_at DESC LIMIT 200`);return res.json({requests:q});}catch{return res.status(503).json({error:"Score service unavailable."});}
});
app.delete("/api/admin/banz-scores/:id",async(req,res)=>{
 if(!scoreAdmin(req))return res.status(401).json({error:"Administrator session required."});
 if(!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(req.params.id))return res.status(400).json({error:"Invalid request ID."});
 try{await scoreReady;const q=await db.execute(sql`UPDATE banz_score_requests SET score_code=NULL,fulfilled_at=NULL WHERE id=${req.params.id}::uuid AND score_code IS NOT NULL RETURNING id`);return q.length?res.json({ok:true}):res.status(404).json({error:"No supplied score to clear."});}catch{return res.status(503).json({error:"Score service unavailable."});}
});
app.delete("/api/admin/banz-rank-requests/:id",async(req,res)=>{if(!scoreAdmin(req))return res.status(401).json({error:"Administrator session required."});if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(req.params.id))return res.status(400).json({error:"Invalid request ID."});try{await scoreReady;const q=await db.execute(sql`DELETE FROM banz_score_requests WHERE id=${req.params.id}::uuid RETURNING id`);return q.length?res.json({ok:true}):res.status(404).json({error:"Request not found."});}catch{return res.status(503).json({error:"Score service unavailable."});}});
app.patch("/api/admin/banz-scores/:id",async(req,res)=>{
 if(!scoreAdmin(req))return res.status(401).json({error:"Administrator session required."});
 const code=req.body?.scoreCode;if(typeof code!=="string"||!/^\d{7}$/.test(code)||!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(req.params.id))return res.status(400).json({error:"Enter exactly seven digits."});
 try{await scoreReady;const q=await db.execute(sql`UPDATE banz_score_requests SET score_code=${code},fulfilled_at=now() WHERE id=${req.params.id}::uuid RETURNING id`);return q.length?res.json({ok:true}):res.status(404).json({error:"Request not found."});}catch{return res.status(503).json({error:"Score service unavailable."});}
});

app.use("/api", api);

if (process.env.NODE_ENV === "production") {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const webRoot = path.resolve(here, "../../dist");
  app.use(express.static(webRoot, { index: false }));
  const sendAppShell = async (_req: express.Request, res: express.Response) => {
    res.setHeader("Cache-Control", "no-store, max-age=0");
    res.setHeader("Pragma", "no-cache");
    try {
      const [html, rows] = await Promise.all([
        readFile(path.join(webRoot, "index.html"), "utf8"),
        db.select().from(platformSettings),
      ]);
      const platforms = Object.fromEntries(rows.map(row => [row.platformKey, row.config]));
      // Embed the persisted settings in the first HTML response so React can
      // render the configured public page immediately, without a default-state flash.
      const payload = JSON.stringify({ platforms }).replace(/</g, "\\u003c");
      const bootstrap = `<script type="application/json" id="bluerank-platform-config">${payload}</script>`;
      res.type("html").send(html.replace('<div id="root"></div>', bootstrap + '<div id="root"></div>'));
    } catch {
      // If the database is briefly unavailable, still serve the app shell.
      res.sendFile(path.join(webRoot, "index.html"));
    }
  };
  app.get(["/editor", "/editor/*splat", "/super-admin", "/super-admin/*splat"], sendAppShell);
  app.get("/{*splat}", sendAppShell);
}

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () => {
  console.log(`BlueRank server listening on ${port}`);
});
