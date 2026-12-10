-- Event slugs only need to be unique within their organization.
DROP INDEX "Event_slug_key";
CREATE UNIQUE INDEX "Event_userId_slug_key" ON "Event"("userId", "slug");

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "slug" TEXT;

-- Existing organizations get a slug from their name, made unique with part
-- of their id.
UPDATE "User"
SET "slug" = trim(both '-' from regexp_replace(lower("name"), '[^a-z0-9]+', '-', 'g'))
  || '-' || substr("id"::text, 1, 6);

ALTER TABLE "User" ALTER COLUMN "slug" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "User_slug_key" ON "User"("slug");
