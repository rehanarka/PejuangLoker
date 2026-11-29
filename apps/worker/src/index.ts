import {
  PrismaClient,
  type Job,
  type ScrapeSearch,
  type ScrapeSource,
  type UserProfile,
} from '@prisma/client';
import { Worker } from 'bullmq';
import { config } from 'dotenv';
import { Redis } from 'ioredis';
import { searchKalibrr } from './providers/kalibrr.js';
import {
  canonicalizeUrl,
  extractJobLinks,
  fetchPage,
  scrapeJobPage,
  type ParsedJob,
} from './scraper.js';

config({ path: '../../.env' });
config();

const MAINTENANCE_QUEUE = 'maintenance';
const SCRAPE_QUEUE = 'scrape';
const REDIS_URL = process.env.REDIS_URL ?? 'redis://localhost:6379';
const MAX_SOURCES_PER_RUN = Math.min(
  20,
  Math.max(1, Number(process.env.SCRAPER_MAX_SOURCES_PER_RUN ?? 5)),
);
const MAX_JOBS_PER_SOURCE = Math.min(
  50,
  Math.max(1, Number(process.env.SCRAPER_MAX_JOBS_PER_SOURCE ?? 25)),
);
const MAX_PAGES_PER_SOURCE = Math.min(
  10,
  Math.max(1, Number(process.env.SCRAPER_MAX_PAGES_PER_SOURCE ?? 3)),
);
const REQUEST_DELAY_MS = Math.max(
  500,
  Number(process.env.SCRAPER_REQUEST_DELAY_MS ?? 2500),
);
const MAX_JOBS_PER_SEARCH = Math.min(
  120,
  Math.max(15, Number(process.env.SCRAPER_MAX_JOBS_PER_SEARCH ?? 60)),
);
const MAJOR_CITIES = [
  'Jakarta',
  'Surabaya',
  'Bandung',
  'Medan',
  'Semarang',
  'Makassar',
  'Yogyakarta',
  'Denpasar',
];

const prisma = new PrismaClient();
const connection = new Redis(REDIS_URL, { maxRetriesPerRequest: null });

connection.on('error', (error: Error) => {
  console.error(`[worker] Redis error: ${error.message}`);
});

type Owner = {
  role: 'JOB_SEEKER' | 'ADMIN';
  email: string;
  profile: UserProfile | null;
};

type SourceWithOwner = ScrapeSource & { createdBy: Owner };
type SearchWithOwner = ScrapeSearch & { createdBy: Owner };

interface CrawlSummary {
  found: number;
  imported: number;
  skipped: number;
  errors: number;
  jobIds: string[];
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function uniqueSlug(base: string): string {
  return `${base || 'item'}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokens(value: string): Set<string> {
  const stopWords = new Set(['dan', 'atau', 'the', 'and', 'for', 'di', 'ke', 'of']);
  return new Set(
    normalizeText(value)
      .split(' ')
      .filter((token) => token.length > 2 && !stopWords.has(token)),
  );
}

function jaccard(first: string, second: string): number {
  const a = tokens(first);
  const b = tokens(second);
  if (a.size === 0 || b.size === 0) {
    return normalizeText(first) === normalizeText(second) ? 1 : 0;
  }
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection += 1;
  }
  return intersection / (a.size + b.size - intersection);
}

function duplicateScore(
  first: { title: string; companyName: string; city: string },
  second: { title: string; companyName: string; city: string },
): number {
  const title = jaccard(first.title, second.title);
  const company =
    normalizeText(first.companyName) === normalizeText(second.companyName) ? 1 : 0;
  const city = normalizeText(first.city) === normalizeText(second.city) ? 1 : 0;
  return Number((title * 0.6 + company * 0.25 + city * 0.15).toFixed(3));
}

function matchesPreferences(
  parsed: ParsedJob,
  role: Owner['role'],
  profile: UserProfile | null,
): boolean {
  if (role === 'ADMIN') return true;
  if (!profile) return true;

  const locations = profile.preferredLocations
    .map(normalizeText)
    .filter(Boolean);
  const locationText = normalizeText(
    `${parsed.city} ${parsed.province ?? ''} ${
      parsed.workMode === 'REMOTE' ? 'remote' : ''
    }`,
  );

  if (
    locations.length > 0 &&
    !locations.some((location) => locationText.includes(location))
  ) {
    return false;
  }

  const keywords = [
    ...profile.skills.flatMap((skill) => normalizeText(skill).split(' ')),
    ...profile.preferredCategories.flatMap((category) =>
      normalizeText(category).split(' '),
    ),
  ].filter((word) => word.length > 3);

  if (keywords.length === 0) return true;

  const haystack = normalizeText(`${parsed.title} ${parsed.description}`);
  return keywords.some((keyword) => haystack.includes(keyword));
}

async function resolveCompany(
  name: string,
  city: string,
  province: string | undefined,
  website: string | undefined,
): Promise<string> {
  const base = slugify(name) || 'perusahaan';
  let company = await prisma.company.findUnique({ where: { slug: base } });

  if (!company) {
    company = await prisma.company.create({
      data: {
        name,
        slug: base,
        website,
        locations: {
          create: { city, province: province ?? '', isPrimary: true },
        },
      },
    });
    return company.id;
  }

  if (website && !company.website) {
    await prisma.company.update({
      where: { id: company.id },
      data: { website },
    });
  }

  const location = await prisma.companyLocation.findFirst({
    where: { companyId: company.id, city },
  });
  if (!location) {
    await prisma.companyLocation.create({
      data: { companyId: company.id, city, province: province ?? '' },
    });
  }

  return company.id;
}

async function makeJobSlug(title: string, companyName: string): Promise<string> {
  const base = slugify(`${title}-${companyName}`) || 'lowongan';
  const existing = await prisma.job.findUnique({ where: { slug: base } });
  return existing ? uniqueSlug(base) : base;
}

async function createDuplicateCandidates(
  job: Job,
  companyName: string,
): Promise<string | null> {
  const candidates = await prisma.job.findMany({
    where: {
      id: { not: job.id },
      status: { in: ['ACTIVE', 'PENDING_REVIEW'] },
      OR: [{ companyId: job.companyId }, { locationCity: job.locationCity }],
    },
    include: { company: true },
    take: 100,
  });

  let best: { candidate: (typeof candidates)[number]; score: number } | null =
    null;

  for (const candidate of candidates) {
    const score = duplicateScore(
      {
        title: job.title,
        companyName,
        city: job.locationCity,
      },
      {
        title: candidate.title,
        companyName: candidate.company.name,
        city: candidate.locationCity,
      },
    );
    if (score < 0.72) continue;

    const [primary, secondary] =
      candidate.createdAt <= job.createdAt ? [candidate, job] : [job, candidate];

    const existing = await prisma.duplicateCandidate.findFirst({
      where: {
        OR: [
          { primaryJobId: primary.id, secondaryJobId: secondary.id },
          { primaryJobId: secondary.id, secondaryJobId: primary.id },
        ],
      },
    });
    if (!existing) {
      await prisma.duplicateCandidate.create({
        data: {
          primaryJobId: primary.id,
          secondaryJobId: secondary.id,
          score,
        },
      });
    }

    if (score >= 0.82 && (!best || score > best.score)) {
      best = { candidate, score };
    }
  }

  if (!best) return null;
  return best.candidate.duplicateOfJobId ?? best.candidate.id;
}

async function upsertScrapedJob(
  createdById: string,
  parsed: ParsedJob,
): Promise<{ jobId: string; created: boolean }> {
  const companyId = await resolveCompany(
    parsed.companyName,
    parsed.city,
    parsed.province,
    parsed.companyWebsite,
  );
  const canonicalUrl = canonicalizeUrl(parsed.sourceUrl);
  const now = new Date();

  const existingSource = await prisma.jobSource.findUnique({
    where: { canonicalUrl },
    include: { job: true },
  });

  if (existingSource) {
    const job = await prisma.job.update({
      where: { id: existingSource.jobId },
      data: {
        title: parsed.title,
        description: parsed.description,
        descriptionIsSummary: true,
        companyId,
        locationCity: parsed.city,
        locationProvince: parsed.province ?? null,
        workMode: parsed.workMode,
        employmentType: parsed.employmentType,
        salaryMin: parsed.salaryMin,
        salaryMax: parsed.salaryMax,
        salaryCurrency: parsed.salaryCurrency,
        publishedAt: parsed.publishedAt,
        deadline: parsed.deadline,
        status: 'ACTIVE',
        lastCheckedAt: now,
      },
    });

    await prisma.jobSource.update({
      where: { id: existingSource.id },
      data: {
        sourceName: parsed.sourceName,
        sourceUrl: parsed.sourceUrl,
        externalId: parsed.externalId,
        lastCheckedAt: now,
      },
    });

    return { jobId: job.id, created: false };
  }

  const slug = await makeJobSlug(parsed.title, parsed.companyName);
  const job = await prisma.job.create({
    data: {
      slug,
      title: parsed.title,
      description: parsed.description,
      descriptionIsSummary: true,
      companyId,
      locationCity: parsed.city,
      locationProvince: parsed.province ?? null,
      workMode: parsed.workMode,
      employmentType: parsed.employmentType,
      salaryMin: parsed.salaryMin,
      salaryMax: parsed.salaryMax,
      salaryCurrency: parsed.salaryCurrency,
      publishedAt: parsed.publishedAt,
      deadline: parsed.deadline,
      status: 'ACTIVE',
      lastCheckedAt: now,
      createdById,
      sources: {
        create: {
          sourceName: parsed.sourceName,
          sourceUrl: parsed.sourceUrl,
          canonicalUrl,
          externalId: parsed.externalId,
          method: 'URL_SCRAPE',
          lastCheckedAt: now,
        },
      },
    },
  });

  const rootDuplicateId = await createDuplicateCandidates(
    job,
    parsed.companyName,
  );
  if (rootDuplicateId && rootDuplicateId !== job.id) {
    await prisma.job.update({
      where: { id: job.id },
      data: { duplicateOfJobId: rootDuplicateId },
    });
  }

  return { jobId: job.id, created: true };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function errorMessage(error: unknown): string {
  return (error instanceof Error ? error.message : String(error)).slice(0, 1000);
}

async function crawlSource(source: SourceWithOwner): Promise<CrawlSummary> {
  const detailLinks: string[] = [];
  const seenDetails = new Set<string>();
  const visitedPages = new Set<string>();
  let foundPages = 0;

  if (source.mode === 'SINGLE_URL') {
    detailLinks.push(source.url);
    seenDetails.add(canonicalizeUrl(source.url));
  } else {
    const pageQueue = [source.url];

    while (
      pageQueue.length > 0 &&
      foundPages < MAX_PAGES_PER_SOURCE &&
      detailLinks.length < MAX_JOBS_PER_SOURCE
    ) {
      const pageUrl = pageQueue.shift() as string;
      const canonicalPage = canonicalizeUrl(pageUrl);
      if (visitedPages.has(canonicalPage)) continue;
      visitedPages.add(canonicalPage);

      const { html, finalUrl } = await fetchPage(pageUrl);
      foundPages += 1;

      const { jobLinks, nextPages } = extractJobLinks(html, finalUrl);

      for (const link of jobLinks) {
        const canonicalLink = canonicalizeUrl(link);
        if (seenDetails.has(canonicalLink)) continue;
        seenDetails.add(canonicalLink);
        detailLinks.push(link);
        if (detailLinks.length >= MAX_JOBS_PER_SOURCE) break;
      }

      for (const nextPage of nextPages) {
        if (!visitedPages.has(canonicalizeUrl(nextPage))) {
          pageQueue.push(nextPage);
        }
      }

      if (
        foundPages < MAX_PAGES_PER_SOURCE &&
        pageQueue.length > 0 &&
        detailLinks.length < MAX_JOBS_PER_SOURCE
      ) {
        await sleep(REQUEST_DELAY_MS);
      }
    }

    if (detailLinks.length === 0) {
      detailLinks.push(source.url);
      seenDetails.add(canonicalizeUrl(source.url));
    }
  }

  let imported = 0;
  let skipped = 0;
  let errors = 0;
  const jobIds: string[] = [];

  for (let index = 0; index < detailLinks.length; index += 1) {
    if (index > 0) await sleep(REQUEST_DELAY_MS);

    try {
      const parsed = await scrapeJobPage(detailLinks[index]);

      if (
        !matchesPreferences(parsed, source.createdBy.role, source.createdBy.profile)
      ) {
        skipped += 1;
        continue;
      }

      const result = await upsertScrapedJob(source.createdById, parsed);
      jobIds.push(result.jobId);
      imported += 1;
    } catch (error) {
      errors += 1;
      console.error(
        `[scraper] detail gagal ${detailLinks[index]}: ${errorMessage(error)}`,
      );
    }
  }

  return {
    found: detailLinks.length,
    imported,
    skipped,
    errors,
    jobIds,
  };
}

async function loadSource(sourceId: string): Promise<SourceWithOwner | null> {
  return prisma.scrapeSource.findUnique({
    where: { id: sourceId },
    include: {
      createdBy: {
        select: {
          role: true,
          email: true,
          profile: true,
        },
      },
    },
  });
}

async function processScrapeSource(sourceId: string): Promise<{
  found?: number;
  imported?: number;
  skipped?: number;
  errors?: number;
  skippedSource?: boolean;
  error?: string;
}> {
  const source = await loadSource(sourceId);
  if (!source) return { skippedSource: true };
  if (source.status === 'PAUSED') return { skippedSource: true };

  const startedAt = new Date();
  const nextRunAt = new Date(
    startedAt.getTime() + source.frequencyHours * 60 * 60 * 1000,
  );

  try {
    const summary = await crawlSource(source);

    if (summary.found > 0 && summary.imported === 0 && summary.errors > 0) {
      throw new Error(
        `${summary.errors} halaman lowongan gagal diproses. Cek URL/struktur halaman.`,
      );
    }

    await prisma.scrapeSource.update({
      where: { id: source.id },
      data: {
        status: 'ACTIVE',
        lastRunAt: startedAt,
        nextRunAt,
        lastError: null,
        lastJobId: summary.jobIds[0] ?? source.lastJobId,
        lastFound: summary.found,
        lastImported: summary.imported,
        lastSkipped: summary.skipped,
        successCount: { increment: 1 },
        consecutiveFailures: 0,
      },
    });

    console.log(
      `[scraper] ${source.url}: found=${summary.found} imported=${summary.imported} skipped=${summary.skipped} errors=${summary.errors}`,
    );

    return summary;
  } catch (error) {
    const message = errorMessage(error);
    const consecutiveFailures = source.consecutiveFailures + 1;
    const backoffHours = Math.min(
      source.frequencyHours * 2 ** Math.min(consecutiveFailures, 4),
      168,
    );
    const retryAt = new Date(
      startedAt.getTime() + backoffHours * 60 * 60 * 1000,
    );

    await prisma.scrapeSource.update({
      where: { id: source.id },
      data: {
        status: 'ERROR',
        lastRunAt: startedAt,
        nextRunAt: retryAt,
        lastError: message,
        failureCount: { increment: 1 },
        consecutiveFailures,
      },
    });

    console.error(`[scraper] ${source.url} gagal: ${message}`);
    return { error: message };
  }
}

async function processDueScrapeSources(): Promise<{
  processed: number;
  failed: number;
}> {
  const sources = await prisma.scrapeSource.findMany({
    where: {
      status: { in: ['ACTIVE', 'ERROR'] },
      nextRunAt: { lte: new Date() },
    },
    orderBy: { nextRunAt: 'asc' },
    take: MAX_SOURCES_PER_RUN,
  });

  let failed = 0;

  for (let index = 0; index < sources.length; index += 1) {
    const result = await processScrapeSource(sources[index].id);
    if (result.error) failed += 1;
    if (index < sources.length - 1) await sleep(REQUEST_DELAY_MS);
  }

  console.log(
    `[scraper] Due run: ${sources.length} sumber, ${failed} gagal`,
  );
  return { processed: sources.length, failed };
}

async function loadSearch(searchId: string): Promise<SearchWithOwner | null> {
  return prisma.scrapeSearch.findUnique({
    where: { id: searchId },
    include: {
      createdBy: {
        select: { role: true, email: true, profile: true },
      },
    },
  });
}

async function processScrapeSearch(searchId: string): Promise<{
  found?: number;
  imported?: number;
  skipped?: number;
  errors?: number;
  skippedSearch?: boolean;
  error?: string;
}> {
  const search = await loadSearch(searchId);
  if (!search) return { skippedSearch: true };
  if (search.status === 'PAUSED') return { skippedSearch: true };

  const startedAt = new Date();
  const nextRunAt = new Date(
    startedAt.getTime() + search.frequencyHours * 60 * 60 * 1000,
  );

  try {
    const locations =
      search.location && search.location.toLowerCase() !== 'indonesia'
        ? [search.location]
        : MAJOR_CITIES;
    const collected: ParsedJob[] = [];
    const seen = new Set<string>();

    for (let index = 0; index < locations.length; index += 1) {
      if (collected.length >= MAX_JOBS_PER_SEARCH) break;
      const jobs = await searchKalibrr(
        search.keyword,
        locations[index],
        search.pages,
      );
      for (const job of jobs) {
        if (seen.has(job.sourceUrl)) continue;
        seen.add(job.sourceUrl);
        collected.push(job);
        if (collected.length >= MAX_JOBS_PER_SEARCH) break;
      }
      if (index < locations.length - 1 && collected.length < MAX_JOBS_PER_SEARCH) {
        await sleep(REQUEST_DELAY_MS);
      }
    }

    const jobs = collected;
    let imported = 0;
    let errors = 0;

    for (const parsed of jobs) {
      try {
        await upsertScrapedJob(search.createdById, parsed);
        imported += 1;
      } catch (error) {
        errors += 1;
        console.error(
          `[scraper] pencarian ${search.keyword} gagal menyimpan ${parsed.sourceUrl}: ${errorMessage(error)}`,
        );
      }
    }

    if (jobs.length > 0 && imported === 0 && errors > 0) {
      throw new Error(`${errors} lowongan gagal disimpan.`);
    }

    await prisma.scrapeSearch.update({
      where: { id: search.id },
      data: {
        status: 'ACTIVE',
        lastRunAt: startedAt,
        nextRunAt,
        lastError: errors > 0 ? `${errors} lowongan gagal disimpan.` : null,
        lastFound: jobs.length,
        lastImported: imported,
        lastSkipped: 0,
        successCount: { increment: 1 },
        consecutiveFailures: 0,
      },
    });

    console.log(
      `[scraper] "${search.keyword}" (${search.location}): found=${jobs.length} imported=${imported} errors=${errors}`,
    );

    return { found: jobs.length, imported, skipped: 0, errors };
  } catch (error) {
    const message = errorMessage(error);
    const consecutiveFailures = search.consecutiveFailures + 1;
    const backoffHours = Math.min(
      search.frequencyHours * 2 ** Math.min(consecutiveFailures, 4),
      168,
    );
    const retryAt = new Date(
      startedAt.getTime() + backoffHours * 60 * 60 * 1000,
    );

    await prisma.scrapeSearch.update({
      where: { id: search.id },
      data: {
        status: 'ERROR',
        lastRunAt: startedAt,
        nextRunAt: retryAt,
        lastError: message,
        failureCount: { increment: 1 },
        consecutiveFailures,
      },
    });

    console.error(
      `[scraper] pencarian "${search.keyword}" gagal: ${message}`,
    );
    return { error: message };
  }
}

const MAX_SEARCHES_PER_CRON = Math.min(
  25,
  Math.max(1, Number(process.env.SCRAPER_MAX_SEARCHES_PER_RUN ?? 10)),
);
const CRON_DEADLINE_MS = Math.max(
  60_000,
  Number(process.env.SCRAPER_CRON_DEADLINE_MS ?? 20 * 60 * 1000),
);

async function processDueScrapeSearches(): Promise<{
  processed: number;
  failed: number;
}> {
  const searches = await prisma.scrapeSearch.findMany({
    where: {
      status: { in: ['ACTIVE', 'ERROR'] },
      nextRunAt: { lte: new Date() },
    },
    orderBy: { nextRunAt: 'asc' },
    take: MAX_SEARCHES_PER_CRON,
  });

  let failed = 0;

  for (let index = 0; index < searches.length; index += 1) {
    const result = await processScrapeSearch(searches[index].id);
    if (result.error) failed += 1;
    if (index < searches.length - 1) await sleep(REQUEST_DELAY_MS);
  }

  console.log(
    `[scraper] Due searches: ${searches.length} pencarian, ${failed} gagal`,
  );
  return { processed: searches.length, failed };
}

/**
 * Mode cron: proses pekerjaan yang jatuh tempo lalu keluar.
 * Dipakai oleh GitHub Actions / cron host tanpa worker yang hidup terus.
 */
async function runOnce(): Promise<void> {
  const startedAt = Date.now();
  const summary = {
    expired: 0,
    processed: 0,
    failed: 0,
  };

  const expired = await expireOverdueJobs();
  summary.expired = expired.expired;
  console.log(`[cron] ${summary.expired} lowongan kedaluwarsa`);

  const budgetLeft = () => Date.now() - startedAt < CRON_DEADLINE_MS;

  if (budgetLeft()) {
    const sources = await processDueScrapeSources();
    summary.processed += sources.processed;
    summary.failed += sources.failed;
  }

  if (budgetLeft()) {
    const searches = await processDueScrapeSearches();
    summary.processed += searches.processed;
    summary.failed += searches.failed;
  }

  console.log(
    `[cron] selesai dalam ${Math.round((Date.now() - startedAt) / 1000)}s: ${JSON.stringify(summary)}`,
  );
}

async function expireOverdueJobs(): Promise<{ expired: number }> {
  const result = await prisma.job.updateMany({
    where: { status: 'ACTIVE', deadline: { lt: new Date() } },
    data: { status: 'EXPIRED' },
  });
  return { expired: result.count };
}

const RUN_ONCE = process.argv.includes('--once') || process.env.WORKER_MODE === 'once';

if (RUN_ONCE) {
  await runOnce()
    .catch((error) => {
      console.error(`[cron] gagal: ${errorMessage(error)}`);
      process.exitCode = 1;
    })
    .finally(async () => {
      connection.disconnect();
      await prisma.$disconnect();
    });
} else {
  startWorkers();
}

function startWorkers(): void {
const maintenanceWorker = new Worker(
  MAINTENANCE_QUEUE,
  async (job) => {
    if (job.name === 'expire-overdue-jobs') {
      const result = await expireOverdueJobs();
      console.log(`[worker] ${result.expired} lowongan kedaluwarsa`);
      return result;
    }

    console.warn(`[worker] Job maintenance tidak dikenal: ${job.name}`);
    return { skipped: true };
  },
  { connection },
);

const scrapeWorker = new Worker(
  SCRAPE_QUEUE,
  async (job) => {
    if (job.name === 'scrape-due-sources') {
      return processDueScrapeSources();
    }

    if (job.name === 'scrape-due-searches') {
      return processDueScrapeSearches();
    }

    if (job.name === 'scrape-search') {
      const searchId = String(
        (job.data as { searchId?: string } | undefined)?.searchId ?? '',
      );
      if (!searchId) throw new Error('searchId wajib diisi.');
      return processScrapeSearch(searchId);
    }

    if (job.name === 'scrape-source') {
      const sourceId = String(
        (job.data as { sourceId?: string } | undefined)?.sourceId ?? '',
      );
      if (!sourceId) throw new Error('sourceId wajib diisi.');
      return processScrapeSource(sourceId);
    }

    throw new Error(`Job scraping tidak dikenal: ${job.name}`);
  },
  { connection },
);

for (const worker of [maintenanceWorker, scrapeWorker]) {
  worker.on('completed', (job) => {
    console.log(`[worker] Job ${job.id} (${job.name}) selesai.`);
  });
  worker.on('failed', (job, error) => {
    console.error(
      `[worker] Job ${job?.id} (${job?.name}) gagal: ${error.message}`,
    );
  });
}

async function shutdown(signal: string): Promise<void> {
  console.log(`[worker] Menerima ${signal}, menutup worker...`);
  await Promise.all([maintenanceWorker.close(), scrapeWorker.close()]);
  connection.disconnect();
  await prisma.$disconnect();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

console.log(
  `[worker] Menunggu queue "${MAINTENANCE_QUEUE}" dan "${SCRAPE_QUEUE}" (${REDIS_URL})`,
);
}
