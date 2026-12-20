-- Public ranking-form submissions do not require visitor accounts.
-- Remove legacy PIN storage columns so no authentication secrets are retained.
ALTER TABLE "ranking_submissions"
  DROP COLUMN IF EXISTS "pin_ciphertext",
  DROP COLUMN IF EXISTS "pin_iv",
  DROP COLUMN IF EXISTS "pin_auth_tag",
  DROP COLUMN IF EXISTS "last_viewed_at",
  DROP COLUMN IF EXISTS "last_viewed_by",
  DROP COLUMN IF EXISTS "view_count";
ALTER TABLE "ranking_submissions"
  ALTER COLUMN "action" SET DEFAULT 'SUBMIT';
