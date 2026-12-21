import type { NextFunction, Request, Response } from "express";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createRemoteJWKSet, jwtVerify } from "jose";

const authBaseUrl = process.env.NEON_AUTH_URL;
if (!authBaseUrl) {
  throw new Error("NEON_AUTH_URL is required to verify BlueRank sessions.");
}

const jwks = createRemoteJWKSet(
  new URL(`${authBaseUrl.replace(/\\/$/, "")}/.well-known/jwks.json`),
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

function readSignedBootstrapCookie(
  req: Request,
  cookieName: string,
  secretVariable: string,
  identity: string,
  allowedPath: string,
): boolean {
  if (req.path !== allowedPath && !req.path.startsWith(`${allowedPath}/`)) return false;

  const secret = process.env[secretVariable] ?? "";
  if (secret.length < 32) return false;

  const prefix = `${cookieName}=`;
  const cookie = (req.headers.cookie ?? "")
    .split(";")
    .map(part => part.trim())
    .find(part => part.startsWith(prefix))
    ?.slice(prefix.length);

  if (!cookie) return false;
  const parts = cookie.split(".");
  if (parts.length !== 2) return false;

  const [expiryText, signature] = parts;
  if (!/^\\d{13}$/.test(expiryText) || !/^[a-f0-9]{64}$/i.test(signature)) return false;

  const expiry = Number(expiryText);
  const now = Date.now();
  if (!Number.isSafeInteger(expiry) || expiry <= now || expiry > now + 8 * 60 * 60 * 1000) return false;

  const expected = createHmac("sha256", secret)
    .update(`${identity}:${expiryText}`)
    .digest();
  const actual = Buffer.from(signature, "hex");

  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function hasEditorBootstrapSession(req: Request) {
  return readSignedBootstrapCookie(
    req,
    "br_editor_session",
    "EDITOR_DASHBOARD_ACCESS_KEY",
    "bg-offixia@gmail.com",
    "/editor",
  );
}

function hasAdminBootstrapSession(req: Request) {
  return readSignedBootstrapCookie(
    req,
    "br_admin_session",
    "ADMIN_DASHBOARD_ACCESS_KEY",
    "offixiatoolz@gmail.com",
    "/admin",
  );
}

export async function requireUser(req: Request, res: Response, next: NextFunction) {
  const header = req.header("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : "";

  if (!token && hasEditorBootstrapSession(req)) {
    req.user = { id: "editor-bootstrap:bg-offixia@gmail.com", email: "bg-offixia@gmail.com" };
    return next();
  }

  if (!token && hasAdminBootstrapSession(req)) {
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
    return next();
  } catch {
    return res.status(401).json({ error: "Your session is invalid or expired. Please sign in again." });
  }
}
