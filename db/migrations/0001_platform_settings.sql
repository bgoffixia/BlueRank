CREATE TABLE IF NOT EXISTS "platform_settings" (
  "platform_key" text PRIMARY KEY NOT NULL,
  "config" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

INSERT INTO "platform_settings" ("platform_key", "config") VALUES
('neon', '{"enabled":true,"title":"NEON RANK","subtitle":"Digital Ranking Platform","nameLabel":"Name","surnameLabel":"Surname","loginLabel":"LOGIN","skipLabel":"Skip for now","chooseLabel":"Choose another ranking platform","contactEmail":"support@infomail.click","primaryColor":"#04a652"}'::jsonb),
('bred', '{"enabled":true,"title":"BRED RANK","subtitle":"Digital Ranking Platform","loginLabel":"Login","loginPlaceholder":"Enter login","continueLabel":"CONTINUE","pinPrompt":"Please enter your PIN","primaryColor":"#b51f35"}'::jsonb)
ON CONFLICT ("platform_key") DO NOTHING;
