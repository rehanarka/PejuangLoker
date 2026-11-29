-- CreateEnum
CREATE TYPE "ScrapeStatus" AS ENUM ('ACTIVE', 'PAUSED', 'ERROR');

-- AlterEnum
ALTER TYPE "SourceMethod" ADD VALUE 'URL_SCRAPE';

-- AlterTable
ALTER TABLE "Job" ADD COLUMN     "descriptionIsSummary" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "ScrapeSource" (
    "id" UUID NOT NULL,
    "url" TEXT NOT NULL,
    "label" TEXT,
    "status" "ScrapeStatus" NOT NULL DEFAULT 'ACTIVE',
    "frequencyHours" INTEGER NOT NULL DEFAULT 24,
    "lastRunAt" TIMESTAMP(3),
    "nextRunAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastError" TEXT,
    "lastJobId" UUID,
    "successCount" INTEGER NOT NULL DEFAULT 0,
    "failureCount" INTEGER NOT NULL DEFAULT 0,
    "createdById" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScrapeSource_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ScrapeSource_url_key" ON "ScrapeSource"("url");

-- CreateIndex
CREATE INDEX "ScrapeSource_status_nextRunAt_idx" ON "ScrapeSource"("status", "nextRunAt");

-- CreateIndex
CREATE INDEX "ScrapeSource_createdById_idx" ON "ScrapeSource"("createdById");

-- AddForeignKey
ALTER TABLE "ScrapeSource" ADD CONSTRAINT "ScrapeSource_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
