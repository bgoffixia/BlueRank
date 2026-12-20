# BlueRank

BlueRank is a brand-new, independent application-enrollment and case-management website. It starts with an empty database and a new authentication tenant. No users, profiles, applications, files, passwords, or records are imported from the reference repository or any previous system. BlueRank is not affiliated with or endorsed by Microsoft or any other identity provider.

## Product scope
- Public information and enrollment landing page
- Applicant account registration and sign-in through Neon Managed Auth
- Email verification required before a verified session can use the application API
- Applicant profile creation, draft applications, submission, status tracking, and support messages
- Staff review queue and status decisions with event history
- Role-based access for applicants and authorized staff

**Security boundary:** BlueRank must never request, proxy, store, or validate third-party account passwords, MFA codes, recovery codes, or session cookies. Authentication is only for BlueRank accounts, through the configured Neon Auth project.

## Stack
- Node.js 20+, TypeScript, Express 5
- React + Vite
- Neon PostgreSQL + Drizzle ORM
- Neon Managed Auth via `@neon/auth`
- JWT verification with the Neon Auth JWKS endpoint

## Local setup
1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL` to the pooled connection string for the BlueRank production database (server-only; never use a `VITE_` prefix).
3. Set `NEON_AUTH_URL` and `VITE_NEON_AUTH_URL` to the BlueRank Neon Auth base URL.
4. Add `http://localhost:5173` as a trusted Neon Auth origin for local development. The production origin `https://infomail.click` is already configured.
5. Install dependencies with `npm install`.
6. Run `npm run dev`.

The React app uses Neon Auth for registration and sign-in. New users must verify their email before the API will accept their session. The Express API verifies bearer JWTs against Neon Auth JWKS before handling applicant or staff requests.

## API
- `GET /api/health` — health check
- `GET /api/me` — signed-in profile and role
- `GET /api/applications` — applicant's own applications
- `POST /api/applications` — create a draft
- `PATCH /api/applications/:id` — edit an owned draft or information-requested application
- `POST /api/applications/:id/submit` — submit an application
- `GET /api/applications/:id/events` — view own application history
- `POST /api/support/messages` — send a support message
- `GET /api/staff/applications` — staff review queue
- `PATCH /api/staff/applications/:id/status` — staff review decision

The API derives the applicant identity from the verified Neon Auth JWT. It never accepts an applicant ID or role from the browser. Applicant records are scoped to the authenticated user. Staff access is denied by default.

## Staff access
A trusted database administrator must explicitly promote an existing, verified BlueRank profile. For example, after that person has registered and their profile has been created:

```sql
UPDATE profiles
SET role = 'staff', updated_at = now()
WHERE email = 'reviewer@example.com';
```

Use `admin` for an administrator. Never expose a role-edit endpoint to applicants and never promote an account based only on a submitted email address.

## Fresh database only
- BlueRank uses its own Neon PostgreSQL project and Managed Auth tenant.
- The initial empty schema is in `db/migrations/0000_bluerank_initial.sql` and has been applied to the BlueRank production branch.
- No users, profiles, applications, files, passwords, or records were imported.
- Future schema changes should be made through Drizzle migrations.

## Environment
See [`.env.example`](.env.example). Never commit real credentials. `DATABASE_URL` must remain a server-side secret.

## Production
Target domain: **https://infomail.click**. Neon Auth trusts this origin. DNS, hosting, TLS, and production environment secrets still need to be configured and verified separately. The current Neon email provider uses Neon's shared sender; configure a verified BlueRank sender (for example through Resend SMTP) before public launch.
