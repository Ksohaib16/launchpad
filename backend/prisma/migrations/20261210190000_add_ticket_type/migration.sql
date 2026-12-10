-- CreateEnum
CREATE TYPE "TicketType" AS ENUM ('FREE');

-- AlterTable
ALTER TABLE "TicketCategory" ADD COLUMN     "type" "TicketType" NOT NULL DEFAULT 'FREE';

