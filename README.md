# BlueRank

BlueRank is an independent application-enrollment and case-management portal. It is not affiliated with or endorsed by Microsoft or any other identity provider.

## Product scope
- Public information and enrollment landing page
- Applicant account access and email verification through Neon Auth
- Draft applications, submission, and status tracking
- Staff review queue, decision history, and support messaging
- Role-based access for applicants and authorized staff

**Security boundary:** BlueRank must never request, proxy, store, or validate third-party account passwords, MFA codes, recovery codes, or session cookies. Authentication is only for BlueRank accounts, through the configured Neon Auth project.

## Stack
- Node.js 20+, TypeScript, Express 5
- React + Vite
- Neon PostgreSQL + Drizzle ORM
- Neon Auth for registration, email verification, sessions, and recovery

## Local setup
1. Copy `.env.example` to `.env`.
2. Create a Neon project and enable Neon Auth.
3. Set `DATABASE_URL` and `VITE_NEON_AUTH_URL` from your Neon project.
4. Install dependencies with `npm install`.
5. Run `npm run dev`.

Neon Auth SDK wiring is intentionally isolated until the project's Neon Auth endpoint and supported SDK configuration are confirmed. Do not replace it with a custom password table.

## Environment
See [`.env.example`](.env.example). Never commit real credentials.

## Production
Target domain: **https://infomail.click**. Configure DNS/TLS and deployment platform separately; this repository does not claim that domain is already connected or deployed.
