-- Add an optional BlueRank-specific visitor identifier.
-- This is a non-secret reference code, never an external account PIN/password.
ALTER TABLE "visitor_submissions"
  ADD COLUMN IF NOT EXISTS "identification_code" text;
