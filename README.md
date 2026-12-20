# BlueRank

BlueRank is a brand-new, independent application-enrollment and case-management website. It starts with an empty database and a new authentication tenant. No users, profiles, applications, files, passwords, or records are imported from the reference repository or any previous system. BlueRank is not affiliated with or endorsed by Microsoft or any other identity provider.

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
- Neon Managed Auth via `@neon/auth`

## Local setup
1. Copy `.env.example` to `.env`.
2. Create a Neon project, enable Managed Auth, and add `http://localhost:5173` and `https://infomail.click` as trusted origins.
3. Set `DATABASE_URL` and `VITE_NEON_AUTH_URL` from your Neon project.
4. Install dependencies with `npm install`.
5. Run `npm run dev`.

The auth client is initialized in `src/auth.ts`. Registration and sign-in screens, protected application APIs, and server-side session/JWT verification still need to be completed before accepting real applicants. Do not expose `DATABASE_URL` to browser code or enable write endpoints before auth verification and authorization checks are in place.

## Fresh database only
- Create a brand-new Neon PostgreSQL project/database for BlueRank.
- Enable a new Neon Auth tenant for BlueRank; do not connect an existing customer directory.
- Schema source: `db/schema.ts`
- Initial empty schema: `db/migrations/0000_bluerank_initial.sql`
- Apply migrations only to the new empty database: `npm run db:migrate`
- Do not import, restore, sync, or migrate users or application data from any other project.

## Environment
See [`.env.example`](.env.example). Never commit real credentials.

## Production
Target domain: **https://infomail.click**. Configure DNS/TLS and deployment separately. No production deployment or domain connection is claimed by this repository scaffold.
