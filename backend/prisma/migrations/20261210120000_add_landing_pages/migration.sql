-- AlterTable
ALTER TABLE "Event" DROP COLUMN "page",
ADD COLUMN     "currentPageId" UUID;

-- CreateTable
CREATE TABLE "LandingPage" (
    "id" UUID NOT NULL,
    "eventId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LandingPage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LandingPage_eventId_idx" ON "LandingPage"("eventId");

-- CreateIndex
CREATE UNIQUE INDEX "Event_currentPageId_key" ON "Event"("currentPageId");

-- AddForeignKey
ALTER TABLE "Event" ADD CONSTRAINT "Event_currentPageId_fkey" FOREIGN KEY ("currentPageId") REFERENCES "LandingPage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LandingPage" ADD CONSTRAINT "LandingPage_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

