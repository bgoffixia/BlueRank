import { createAuthClient } from "@neon/auth";

// Neon Auth owns identity, password storage, email verification and sessions.
// This client is only for BlueRank accounts; never collect third-party credentials.
const authUrl = import.meta.env.VITE_NEON_AUTH_URL;

export const authClient = authUrl ? createAuthClient(authUrl) : null;
