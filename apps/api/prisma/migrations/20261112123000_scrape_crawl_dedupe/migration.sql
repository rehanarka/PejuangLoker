-- CreateEnum
CREATE TYPE "ScrapeMode" AS ENUM ('SINGLE_URL', 'LISTING');

-- AlterTable
ALTER TABLE "Job" ADD COLUMN     "duplicateOfJobId" UUID;

-- AlterTable
ALTER TABLE "JobSource" ADD COLUMN     "canonicalUrl" TEXT;

-- AlterTable
ALTER TABLE "ScrapeSource" ADD COLUMN     "consecutiveFailures" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "lastFound" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "lastImported" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "lastSkipped" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "mode" "ScrapeMode" NOT NULL DEFAULT 'LISTING';

-- CreateIndex
CREATE INDEX "Job_duplicateOfJobId_idx" ON "Job"("duplicateOfJobId");

-- CreateIndex
CREATE UNIQUE INDEX "JobSource_canonicalUrl_key" ON "JobSource"("canonicalUrl");

-- AddForeignKey
ALTER TABLE "Job" ADD CONSTRAINT "Job_duplicateOfJobId_fkey" FOREIGN KEY ("duplicateOfJobId") REFERENCES "Job"("id") ON DELETE SET NULL ON UPDATE CASCADE;

