-- Add a required, globally unique username without breaking existing users.
ALTER TABLE "users" ADD COLUMN "username" TEXT;

-- Existing accounts receive deterministic usernames derived from their stable IDs.
UPDATE "users"
SET "username" = 'user_' || LEFT(REPLACE("id"::text, '-', ''), 12)
WHERE "username" IS NULL;

ALTER TABLE "users" ALTER COLUMN "username" SET NOT NULL;

CREATE UNIQUE INDEX "users_username_key" ON "users"("username");
