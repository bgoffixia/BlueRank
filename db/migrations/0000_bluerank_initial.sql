CREATE TYPE "public"."application_status" AS ENUM ('draft', 'submitted', 'in_review', 'needs_information', 'approved', 'declined');

CREATE TABLE "profiles" (
  "id" text PRIMARY KEY NOT NULL,
  "email" text NOT NULL UNIQUE,
  "display_name" text,
  "role" text DEFAULT 'applicant' NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE "applications" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "applicant_id" text NOT NULL REFERENCES "profiles"("id"),
  "category" text NOT NULL,
  "status" "application_status" DEFAULT 'draft' NOT NULL,
  "answers" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "submitted_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE "application_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "application_id" uuid NOT NULL REFERENCES "applications"("id"),
  "actor_id" text NOT NULL REFERENCES "profiles"("id"),
  "event_type" text NOT NULL,
  "note" text,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE "support_messages" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "application_id" uuid REFERENCES "applications"("id"),
  "sender_id" text NOT NULL REFERENCES "profiles"("id"),
  "body" text NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
