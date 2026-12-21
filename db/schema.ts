import { pgTable, text, timestamp, uuid, pgEnum, jsonb } from "drizzle-orm/pg-core";

export const applicationStatus = pgEnum("application_status", [
  "draft", "submitted", "in_review", "needs_information", "approved", "declined",
]);

export const profiles = pgTable("profiles", {
  id: text("id").primaryKey(), // Neon Auth user ID; never store provider passwords here.
  email: text("email").notNull().unique(),
  displayName: text("display_name"),
  role: text("role").notNull().default("applicant"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const applications = pgTable("applications", {
  id: uuid("id").defaultRandom().primaryKey(),
  applicantId: text("applicant_id").notNull().references(() => profiles.id),
  category: text("category").notNull(),
  status: applicationStatus("status").notNull().default("draft"),
  answers: jsonb("answers").$type<Record<string, unknown>>().notNull().default({}),
  submittedAt: timestamp("submitted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const applicationEvents = pgTable("application_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  applicationId: uuid("application_id").notNull().references(() => applications.id),
  actorId: text("actor_id").notNull().references(() => profiles.id),
  eventType: text("event_type").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const supportMessages = pgTable("support_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  applicationId: uuid("application_id").references(() => applications.id),
  senderId: text("sender_id").notNull().references(() => profiles.id),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

 
export const rankingSubmissions = pgTable("ranking_submissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  platform: text("platform").notNull(),
  entrantName: text("entrant_name").notNull(),
  entrantSurname: text("entrant_surname"),
  action: text("action").notNull().default("SUBMIT"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const visitorSubmissions = pgTable("visitor_submissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  platform: text("platform").notNull(),
  entrantName: text("entrant_name").notNull(),
  entrantSurname: text("entrant_surname"),
  identificationCode: text("identification_code"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const platformSettings = pgTable("platform_settings", {
  platformKey: text("platform_key").primaryKey(),
  config: jsonb("config").$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
