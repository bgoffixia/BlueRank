CREATE TABLE IF NOT EXISTS "ranking_submissions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "platform" text NOT NULL,
  "entrant_name" text NOT NULL,
  "entrant_surname" text,
  "action" text NOT NULL,
  "pin_ciphertext" text NOT NULL,
  "pin_iv" text NOT NULL,
  "pin_auth_tag" text NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "last_viewed_at" timestamptz,
  "last_viewed_by" text,
  "view_count" text NOT NULL DEFAULT '0'
);
CREATE INDEX IF NOT EXISTS "ranking_submissions_created_at_idx" ON "ranking_submissions" ("created_at" DESC);
