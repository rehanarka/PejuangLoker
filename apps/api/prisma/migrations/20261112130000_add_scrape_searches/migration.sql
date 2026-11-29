-- CreateTable
CREATE TABLE "ScrapeSearch" (
    "id" UUID NOT NULL,
    "keyword" TEXT NOT NULL,
    "location" TEXT NOT NULL DEFAULT 'Indonesia',
    "pages" INTEGER NOT NULL DEFAULT 1,
    "status" "ScrapeStatus" NOT NULL DEFAULT 'ACTIVE',
    "frequencyHours" INTEGER NOT NULL DEFAULT 24,
    "lastRunAt" TIMESTAMP(3),
    "nextRunAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastError" TEXT,
    "lastFound" INTEGER NOT NULL DEFAULT 0,
    "lastImported" INTEGER NOT NULL DEFAULT 0,
    "lastSkipped" INTEGER NOT NULL DEFAULT 0,
    "successCount" INTEGER NOT NULL DEFAULT 0,
    "failureCount" INTEGER NOT NULL DEFAULT 0,
    "consecutiveFailures" INTEGER NOT NULL DEFAULT 0,
    "createdById" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScrapeSearch_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ScrapeSearch_createdById_keyword_location_key" ON "ScrapeSearch"("createdById", "keyword", "location");

-- CreateIndex
CREATE INDEX "ScrapeSearch_status_nextRunAt_idx" ON "ScrapeSearch"("status", "nextRunAt");

-- CreateIndex
CREATE INDEX "ScrapeSearch_createdById_idx" ON "ScrapeSearch"("createdById");

-- AddForeignKey
ALTER TABLE "ScrapeSearch" ADD CONSTRAINT "ScrapeSearch_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
