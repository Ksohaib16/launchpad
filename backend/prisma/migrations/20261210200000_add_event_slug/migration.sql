-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "registrationClosed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "slug" TEXT;

-- Existing events get a slug from their name, made unique with part of their id.
UPDATE "Event"
SET "slug" = trim(both '-' from regexp_replace(lower("name"), '[^a-z0-9]+', '-', 'g'))
  || '-' || substr("id"::text, 1, 6);

ALTER TABLE "Event" ALTER COLUMN "slug" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Event_slug_key" ON "Event"("slug");
