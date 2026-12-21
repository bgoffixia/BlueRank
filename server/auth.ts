import type { NextFunction, Request, Response } from "express";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createRemoteJWKSet, jwtVerify } from "jose";

const authBaseUrl = process.env.NEON_AUTH_URL;
if (!authBaseUrl) {
  throw new Error("NEON_AUTH_URL is required to verify BlueRank sessions.");
}

const jwks = createRemoteJWKSet(
  new URL(`${authBaseUrl.replace(/\/$/, "")}/.well-known/jwks.json`),
);

export type BlueRankUser = {
  id: string;
  email: string;
  name?: string;
};

declare global {
  namespace Express {
    interface Request {
      user?: BlueRankUser;
    }
  }
}

function hasEditorBootstrapSession(req: Request) {
  if (!req.path.startsWith("/editor/")) return false;
  const secret = process.env.EDITOR_DASHBOARD_ACCESS_KEY ?? "";
  if (secret.length < 32) return false;
  const cookie = (req.headers.cookie ?? "").split(";").map(part => part.trim())
    .find(part => part.startsWith("br_editor_session="))?.slice("br_editor_session=".length);
  if (!cookie) return false;
  const [expiryText, signature] = cookie.split(".");
  const expiry = Number(expiryText);
  if (!Number.isSafeInteger(expiry) || expiry <= Date.now() || expiry > Date.now() + 8 * 60 * 60 * 1000 || !signature) return false;
  const expected = createHmac("sha256", secret).update(`bg-offixia@gmail.com:${expiryText}`).digest("hex");
  const actualBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}

function hasAdminBootstrapSession(req: Request) {
  if (!req.path.startsWith("/admin/")) return false;
  const secret = process.env.ADMIN_DASHBOARD_ACCESS_KEY ?? "";
  if (secret.length < 32) return false;
  const cookie = (req.headers.cookie ?? "").split(";").map(part => part.trim())
    .find(part => part.startsWith("br_admin_session="))?.slice("br_admin_session=".length);
  if (!cookie) return false;
  const [expiryText, signature] = cookie.split(".");
  const expiry = Number(expiryText);
  if (!Number.isSafeInteger(expiry) || expiry <= Date.now() || expiry > Date.now() + 8 * 60 * 60 * 1000 || !signature) return false;
  const email = "offixiatoolz@gmail.com";
  const expected = createHmac("sha256", secret).update(`${email}:${expiryText}`).digest("hex");
  const actualBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}

export async function requireUser(req: Request, res: Response, next: NextFunction) {
  const header = req.header("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token && hasEditorBootstrapSession(req)) {\n    req.user = { id: "editor-bootstrap:bg-offixia@gmail.com", email: "bg-offixia@gmail.com" };\n    return next();\n  }\n  if (!token && hasAdminBootstrapSession(req)) {
    req.user = { id: "admin-bootstrap:offixiatoolz@gmail.com", email: "offixiatoolz@gmail.com" };
    return next();
  }
  if (!token) return res.status(401).json({ error: "Sign in to continue." });

  try {
    const { payload } = await jwtVerify(token, jwks, {
      algorithms: ["RS256", "ES256", "EdDSA"],
    });
    const id = typeof payload.sub === "string" ? payload.sub : "";
    const email = typeof payload.email === "string" ? payload.email.toLowerCase() : "";
    if (!id || !email || payload.email_verified !== true) {
      return res.status(401).json({ error: "A verified BlueRank account is required." });
    }
    req.user = {
      id,
      email,
      name: typeof payload.name === "string" ? payload.name : undefined,
    };
    next();
  } catch {
    return res.status(401).json({ error: "Your session is invalid or expired. Please sign in again." });
  }
}
