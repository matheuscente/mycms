DROP INDEX IF EXISTS "users_username_key";
DROP INDEX IF EXISTS "User_username_idx";
DROP INDEX IF EXISTS "users_username_idx";

CREATE UNIQUE INDEX unique_username_active
ON "users"(username)
WHERE "deletedAt" IS NULL;