import { EmploymentType, WorkMode } from '@prisma/client';
import { load } from 'cheerio';
import { fetchPage, type ParsedJob } from '../scraper.js';

interface KalibrrJob {
  id?: number;
  title?: string;
  name?: string;
  description?: string;
  qualifications?: string;
  slug?: string;
  createdAt?: string;
  applicationEndDate?: string;
  baseSalary?: number | null;
  maximumSalary?: number | null;
  salaryCurrency?: string | null;
  salaryShown?: boolean;
  isWorkFromHome?: boolean;
  isHybrid?: boolean;
  tenure?: string;
  function?: string;
  companyName?: string;
  company?: { code?: string; name?: string; url?: string };
  companyInfo?: { code?: string; name?: string; url?: string };
  googleLocation?: {
    addressComponents?: {
      city?: string;
      region?: string;
      country?: string;
    };
  };
}

interface KalibrrPageData {
  props?: {
    pageProps?: {
      jobs?: KalibrrJob[];
    };
  };
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripHtml(value: string): string {
  return load(`<div>${value}</div>`)('div').text().replace(/\s+/g, ' ').trim();
}

function parseDate(value: string | undefined): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function mapWorkMode(job: KalibrrJob): WorkMode {
  if (job.isWorkFromHome) return WorkMode.REMOTE;
  if (job.isHybrid) return WorkMode.HYBRID;
  return WorkMode.ONSITE;
}

function mapEmploymentType(job: KalibrrJob): EmploymentType {
  const value = normalizeText(String(job.tenure ?? ''));
  if (value.includes('part')) return EmploymentType.PART_TIME;
  if (value.includes('contract')) return EmploymentType.CONTRACT;
  if (value.includes('intern')) return EmploymentType.INTERNSHIP;
  if (value.includes('freelance')) return EmploymentType.FREELANCE;
  return EmploymentType.FULL_TIME;
}

function matchesLocation(job: KalibrrJob, location: string): boolean {
  const address = job.googleLocation?.addressComponents;
  const city = address?.city ?? '';
  const region = address?.region ?? '';
  const country = address?.country ?? '';
  const workMode = mapWorkMode(job);
  const wanted = location.trim().toLowerCase();

  if (wanted === 'remote') return workMode === WorkMode.REMOTE;
  if (wanted && wanted !== 'indonesia') {
    const haystack = normalizeText(`${city} ${region} ${country}`);
    return haystack.includes(normalizeText(wanted));
  }

  return !country || normalizeText(country).includes('indonesia');
}

function matchesKeyword(job: KalibrrJob, keyword: string): boolean {
  const tokens = normalizeText(keyword)
    .split(' ')
    .filter((token) => token.length > 2);
  if (tokens.length === 0) return true;

  const haystack = normalizeText(
    [
      job.title,
      job.name,
      job.description,
      job.qualifications,
      job.function,
      job.companyName,
      job.company?.name,
      job.companyInfo?.name,
    ]
      .filter(Boolean)
      .join(' '),
  );

  return tokens.some((token) => haystack.includes(token));
}

function toParsedJob(job: KalibrrJob): ParsedJob | null {
  const title = String(job.title ?? job.name ?? '').trim();
  const companyName = String(
    job.companyName ?? job.company?.name ?? job.companyInfo?.name ?? '',
  ).trim();
  if (!title || !companyName) return null;

  const companyCode = job.company?.code ?? job.companyInfo?.code;
  const slug = String(job.slug ?? job.id ?? '').trim();
  if (!companyCode || !job.id || !slug) return null;

  const address = job.googleLocation?.addressComponents;
  const city = address?.city?.trim() || (job.isWorkFromHome ? 'Remote' : '');
  if (!city) return null;

  const description =
    stripHtml(String(job.description ?? '')) ||
    `Lowongan ${title} di ${companyName}. Buka sumber asli untuk detail lengkap.`;

  return {
    title,
    description,
    companyName,
    companyWebsite: job.company?.url ?? job.companyInfo?.url,
    city,
    province: address?.region?.trim() || undefined,
    workMode: mapWorkMode(job),
    employmentType: mapEmploymentType(job),
    salaryMin: job.baseSalary ?? undefined,
    salaryMax: job.maximumSalary ?? undefined,
    salaryCurrency: job.salaryCurrency ?? 'IDR',
    publishedAt: parseDate(job.createdAt),
    deadline: parseDate(job.applicationEndDate),
    externalId: String(job.id),
    sourceName: 'kalibrr',
    sourceUrl: `https://www.kalibrr.com/c/${companyCode}/jobs/${job.id}/${slug}`,
  };
}

export async function searchKalibrr(
  keyword: string,
  location: string,
  pages: number,
): Promise<ParsedJob[]> {
  const { html } = await fetchPage(
    `https://www.kalibrr.com/home/te/${encodeURIComponent(keyword)}`,
  );

  const $ = load(html);
  const raw = $('script#__NEXT_DATA__').text();
  if (!raw) {
    throw new Error('Data pencarian Kalibrr tidak ditemukan.');
  }

  const data = JSON.parse(raw) as KalibrrPageData;
  const jobs = data.props?.pageProps?.jobs ?? [];
  const limit = Math.min(15 * Math.max(1, pages), 45);
  const parsed: ParsedJob[] = [];
  const seen = new Set<string>();

  for (const job of jobs.slice(0, limit)) {
    if (!matchesKeyword(job, keyword) || !matchesLocation(job, location)) {
      continue;
    }
    const mapped = toParsedJob(job);
    if (!mapped || seen.has(mapped.sourceUrl)) continue;
    seen.add(mapped.sourceUrl);
    parsed.push(mapped);
  }

  return parsed;
}
