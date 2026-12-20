-- Additive table for public form entries. Visitor accounts are not required.
-- This table stores names and platform selection only; no passwords or PINs.
CREATE TABLE IF NOT EXISTS "visitor_submissions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "platform" text NOT NULL,
  "entrant_name" text NOT NULL,
  "entrant_surname" text,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "visitor_submissions_created_at_idx"
  ON "visitor_submissions" ("created_at" DESC);
