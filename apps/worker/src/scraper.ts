import { EmploymentType, WorkMode } from '@prisma/client';
import { load } from 'cheerio';
import robotsParserDefault from 'robots-parser';
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

type RobotsParser = (
  url: string,
  robotsTxt: string,
) => {
  isAllowed: (url: string, userAgent?: string) => boolean | undefined;
};

const robotsParser = robotsParserDefault as unknown as RobotsParser;

const DEFAULT_BLOCKED_HOSTS = [
  'linkedin.com',
  'jobstreet.co.id',
  'jobstreet.com',
  'glints.com',
];

const USER_AGENT =
  process.env.SCRAPER_USER_AGENT ??
  'PejuangLokerBot/1.0 (+https://pejuangloker.id/bot)';
const TIMEOUT_MS = Number(process.env.SCRAPER_TIMEOUT_MS ?? 15_000);
const MAX_BYTES = 2 * 1024 * 1024;
const MAX_REDIRECTS = 3;

export interface ParsedJob {
  title: string;
  description: string;
  companyName: string;
  companyWebsite?: string;
  city: string;
  province?: string;
  workMode: WorkMode;
  employmentType: EmploymentType;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency: string;
  publishedAt?: Date;
  deadline?: Date;
  externalId?: string;
  sourceName: string;
  sourceUrl: string;
}

function blockedHosts(): string[] {
  return (process.env.SCRAPER_BLOCKED_HOSTS ?? DEFAULT_BLOCKED_HOSTS.join(','))
    .split(',')
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean);
}

function isPrivateIpv4(host: string): boolean {
  const parts = host.split('.');
  if (parts.length !== 4) return false;
  const octets = parts.map((part) => Number(part));
  if (octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) {
    return false;
  }
  const [a, b] = octets;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224
  );
}

function isPrivateIp(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return isPrivateIpv4(address);
  if (family === 6) {
    const value = address.toLowerCase();
    if (value === '::1' || value === '::') return true;
    if (value.startsWith('fc') || value.startsWith('fd') || value.startsWith('fe80')) {
      return true;
    }
    if (value.startsWith('::ffff:')) return isPrivateIpv4(value.slice(7));
    return false;
  }
  return true;
}

async function assertUrlSafe(url: URL): Promise<void> {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('URL harus http atau https.');
  }
  if (url.username || url.password) {
    throw new Error('URL tidak boleh menyertakan kredensial.');
  }
  if (url.port && url.port !== '80' && url.port !== '443') {
    throw new Error('Port URL harus 80 atau 443.');
  }

  const host = url.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    throw new Error('URL mengarah ke alamat privat.');
  }

  const blocked = blockedHosts().find(
    (item) => host === item || host.endsWith(`.${item}`),
  );
  if (blocked) {
    throw new Error(
      `${blocked} tidak mengizinkan scraping. Gunakan API resmi atau impor manual dengan izin.`,
    );
  }

  const addresses = await lookup(host, { all: true, verbatim: true });
  if (addresses.length === 0) {
    throw new Error('Host sumber tidak dapat ditemukan.');
  }
  if (addresses.some((entry) => isPrivateIp(entry.address))) {
    throw new Error('URL mengarah ke alamat privat.');
  }
}

async function assertRobotsAllowed(url: URL): Promise<void> {
  const robotsUrl = new URL('/robots.txt', url.origin);

  let response: Response | undefined;
  let current = robotsUrl;

  for (let redirect = 0; redirect <= 2; redirect += 1) {
    await assertUrlSafe(current);
    try {
      response = await fetch(current, {
        headers: { 'user-agent': USER_AGENT },
        signal: AbortSignal.timeout(5_000),
        redirect: 'manual',
      });
    } catch {
      throw new Error('Tidak bisa memeriksa robots.txt sumber.');
    }

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get('location');
      if (!location) throw new Error('Redirect robots.txt tanpa Location.');
      current = new URL(location, current);
      continue;
    }
    break;
  }

  if (!response) {
    throw new Error('Tidak bisa memeriksa robots.txt sumber.');
  }

  if (response.status === 404) return;
  if (!response.ok) {
    if (response.status === 429 || response.status >= 500) {
      throw new Error(`robots.txt tidak dapat diperiksa (HTTP ${response.status}).`);
    }
    return;
  }

  const contentLength = Number(response.headers.get('content-length') ?? 0);
  if (contentLength > 500_000) return;

  const body = (await response.text()).slice(0, 500_000);
  const robots = robotsParser(robotsUrl.toString(), body);
  if (robots.isAllowed(url.toString(), USER_AGENT) === false) {
    throw new Error('Pengambilan data ditolak oleh robots.txt.');
  }
}

async function fetchHtml(
  initialUrl: string,
): Promise<{ html: string; finalUrl: string }> {
  let current = new URL(initialUrl);

  for (let redirect = 0; redirect <= MAX_REDIRECTS; redirect += 1) {
    await assertUrlSafe(current);

    const response = await fetch(current, {
      redirect: 'manual',
      headers: {
        'user-agent': USER_AGENT,
        accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get('location');
      if (!location) throw new Error('Redirect tanpa header Location.');
      current = new URL(location, current);
      continue;
    }

    if (!response.ok) {
      throw new Error(`Sumber mengembalikan HTTP ${response.status}.`);
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (
      !contentType.includes('text/html') &&
      !contentType.includes('application/xhtml')
    ) {
      throw new Error('Sumber bukan halaman HTML.');
    }

    const contentLength = Number(response.headers.get('content-length') ?? 0);
    if (contentLength > MAX_BYTES) {
      throw new Error('Halaman sumber terlalu besar.');
    }

    const html = await response.text();
    if (Buffer.byteLength(html, 'utf8') > MAX_BYTES) {
      throw new Error('Halaman sumber terlalu besar.');
    }

    return { html, finalUrl: current.toString() };
  }

  throw new Error('Terlalu banyak redirect.');
}

function asArray<T>(value: T | T[] | undefined | null): T[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function flattenJsonLd(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) => flattenJsonLd(item));
  }
  if (value && typeof value === 'object') {
    const object = value as Record<string, unknown>;
    const graph = object['@graph'];
    return graph ? [object, ...flattenJsonLd(graph)] : [object];
  }
  return [];
}

function stripHtml(value: string): string {
  if (!value) return '';
  return load(`<div>${value}</div>`)('div').text().replace(/\s+/g, ' ').trim();
}

function parseDate(value: unknown): Date | undefined {
  if (!value) return undefined;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function mapEmploymentType(value: unknown): EmploymentType {
  const raw = asArray(value as string | string[])[0]?.toUpperCase() ?? '';
  const map: Record<string, EmploymentType> = {
    FULL_TIME: EmploymentType.FULL_TIME,
    PART_TIME: EmploymentType.PART_TIME,
    CONTRACTOR: EmploymentType.CONTRACT,
    CONTRACT: EmploymentType.CONTRACT,
    TEMPORARY: EmploymentType.CONTRACT,
    INTERN: EmploymentType.INTERNSHIP,
    INTERNSHIP: EmploymentType.INTERNSHIP,
    FREELANCE: EmploymentType.FREELANCE,
  };
  return map[raw] ?? EmploymentType.FULL_TIME;
}

function findJobPosting(html: string): Record<string, unknown> | null {
  const $ = load(html);
  const candidates: Record<string, unknown>[] = [];

  $('script[type="application/ld+json"]').each((_, element) => {
    try {
      const parsed: unknown = JSON.parse($(element).text());
      candidates.push(...flattenJsonLd(parsed));
    } catch {
      // Script JSON-LD tidak valid; coba script berikutnya.
    }
  });

  return (
    candidates.find((candidate) => {
      const types = asArray(candidate['@type'] as string | string[]).map((type) =>
        String(type),
      );
      return types.includes('JobPosting');
    }) ?? null
  );
}

function parseSalary(value: unknown): {
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency: string;
} {
  const salary = value as
    | {
        currency?: string;
        value?: number | { minValue?: number; maxValue?: number; value?: number; currency?: string };
      }
    | undefined;

  const rawValue = salary?.value;
  let salaryMin: number | undefined;
  let salaryMax: number | undefined;

  if (typeof rawValue === 'number') {
    salaryMin = Math.round(rawValue);
    salaryMax = Math.round(rawValue);
  } else if (rawValue && typeof rawValue === 'object') {
    if (typeof rawValue.minValue === 'number') salaryMin = Math.round(rawValue.minValue);
    if (typeof rawValue.maxValue === 'number') salaryMax = Math.round(rawValue.maxValue);
    if (typeof rawValue.value === 'number') {
      salaryMin = Math.round(rawValue.value);
      salaryMax = Math.round(rawValue.value);
    }
  }

  if (salaryMin !== undefined && salaryMin <= 0) salaryMin = undefined;
  if (salaryMax !== undefined && salaryMax <= 0) salaryMax = undefined;

  return {
    salaryMin,
    salaryMax,
    salaryCurrency: salary?.currency ?? 'IDR',
  };
}

export async function fetchPage(
  url: string,
): Promise<{ html: string; finalUrl: string }> {
  const target = new URL(url);
  await assertUrlSafe(target);
  await assertRobotsAllowed(target);
  return fetchHtml(url);
}

export function parseJobPostingHtml(html: string, finalUrl: string): ParsedJob {
  const posting = findJobPosting(html);

  if (!posting) {
    throw new Error(
      'JSON-LD JobPosting tidak ditemukan. Gunakan URL detail lowongan yang menyediakan data terstruktur.',
    );
  }

  const title = String(posting.title ?? '').trim();
  const organization = posting.hiringOrganization as
    | { name?: string; sameAs?: string }
    | string
    | undefined;
  const companyName =
    typeof organization === 'string'
      ? organization.trim()
      : String(organization?.name ?? '').trim();
  const description = stripHtml(String(posting.description ?? ''));
  const summary =
    description.length > 1200
      ? `${description.slice(0, 1200).trimEnd()}…`
      : description;

  if (!title) throw new Error('Judul lowongan tidak ditemukan di halaman.');
  if (!companyName) throw new Error('Nama perusahaan tidak ditemukan di halaman.');
  if (summary.length < 40) {
    throw new Error('Deskripsi lowongan tidak ditemukan atau terlalu pendek.');
  }

  const remote =
    asArray(posting.jobLocationType as string | string[]).some((item) =>
      String(item).toUpperCase().includes('TELECOMMUTE'),
    ) ||
    String(posting.jobLocationType ?? '')
      .toUpperCase()
      .includes('TELECOMMUTE');

  let city = '';
  let province = '';
  for (const location of asArray(posting.jobLocation)) {
    const address = (location as { address?: Record<string, unknown> })?.address;
    const locality = String(address?.addressLocality ?? '').trim();
    if (locality) {
      city = locality;
      province = String(address?.addressRegion ?? '').trim();
      break;
    }
  }
  if (!city && remote) city = 'Remote';
  if (!city) throw new Error('Kota lokasi kerja tidak ditemukan di halaman.');

  const salary = parseSalary(posting.baseSalary);
  const identifier = posting.identifier as
    | { value?: string | number }
    | string
    | undefined;
  const externalId =
    typeof identifier === 'object' && identifier?.value !== undefined
      ? String(identifier.value)
      : typeof identifier === 'string'
        ? identifier
        : undefined;

  return {
    title,
    description: summary,
    companyName,
    companyWebsite:
      typeof organization === 'object' && organization?.sameAs
        ? String(organization.sameAs)
        : undefined,
    city,
    province: province || undefined,
    workMode: remote ? WorkMode.REMOTE : WorkMode.ONSITE,
    employmentType: mapEmploymentType(posting.employmentType),
    salaryMin: salary.salaryMin,
    salaryMax: salary.salaryMax,
    salaryCurrency: salary.salaryCurrency,
    publishedAt: parseDate(posting.datePosted) ?? new Date(),
    deadline: parseDate(posting.validThrough),
    externalId,
    sourceName: new URL(finalUrl).hostname.replace(/^www\./, ''),
    sourceUrl: finalUrl,
  };
}

export async function scrapeJobPage(url: string): Promise<ParsedJob> {
  const { html, finalUrl } = await fetchPage(url);
  return parseJobPostingHtml(html, finalUrl);
}

export function canonicalizeUrl(value: string): string {
  const url = new URL(value);
  const ignored = new Set([
    'fbclid',
    'gclid',
    'yclid',
    'mc_cid',
    'mc_eid',
    'ref',
    'ref_src',
  ]);
  const params = [...url.searchParams.entries()]
    .filter(([key]) => !key.startsWith('utm_') && !ignored.has(key))
    .sort(([a], [b]) => a.localeCompare(b));
  const query = new URLSearchParams(params).toString();
  const path = url.pathname.replace(/\/+$/, '') || '/';
  return `${url.hostname.replace(/^www\./, '').toLowerCase()}${path}${
    query ? `?${query}` : ''
  }`;
}

function isSameSite(candidate: URL, base: URL): boolean {
  const host = candidate.hostname.replace(/^www\./, '').toLowerCase();
  const baseHost = base.hostname.replace(/^www\./, '').toLowerCase();
  return (
    host === baseHost ||
    host.endsWith(`.${baseHost}`) ||
    baseHost.endsWith(`.${host}`)
  );
}

function dedupeUrls(urls: string[]): string[] {
  const seen = new Map<string, string>();
  for (const value of urls) {
    try {
      seen.set(canonicalizeUrl(value), value);
    } catch {
      // URL tidak valid, abaikan.
    }
  }
  return [...seen.values()];
}

const JOB_PATH =
  /\/(?:lowongan|loker|jobs?|karir|careers?|vacanc(?:y|ies)|posisi|positions?|opportunit(?:y|ies))\/[^/?#]+/i;
const JOB_ATS_PATH = /\/(?:j|apply)\/[^/?#]+/i;
const UUID_PATH =
  /[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i;
const NUMERIC_ID_PATH = /\/\d{3,}(?:[/?#]|$)/;

function looksLikeJobDetail(url: URL): boolean {
  const path = url.pathname;
  return (
    /\.html?$/i.test(path) ||
    JOB_PATH.test(path) ||
    JOB_ATS_PATH.test(path) ||
    UUID_PATH.test(path) ||
    NUMERIC_ID_PATH.test(path)
  );
}

export function extractJobLinks(
  html: string,
  baseUrl: string,
): { jobLinks: string[]; nextPages: string[] } {
  const $ = load(html);
  const base = new URL(baseUrl);
  const jobLinks: string[] = [];
  const nextPages: string[] = [];

  $('script[type="application/ld+json"]').each((_, element) => {
    try {
      const parsed: unknown = JSON.parse($(element).text());
      for (const candidate of flattenJsonLd(parsed)) {
        const types = asArray(candidate['@type'] as string | string[]).map(
          (type) => String(type),
        );
        if (!types.includes('ItemList')) continue;

        for (const item of asArray(candidate.itemListElement as unknown[])) {
          const object = item as Record<string, unknown>;
          const nested = object.item as
            | string
            | Record<string, unknown>
            | undefined;
          const raw =
            object.url ??
            (typeof nested === 'string' ? nested : nested?.url) ??
            (nested && typeof nested === 'object' ? nested['@id'] : undefined);

          if (typeof raw !== 'string') continue;
          try {
            const url = new URL(raw, base);
            if (isSameSite(url, base) && looksLikeJobDetail(url)) {
              jobLinks.push(url.toString());
            }
          } catch {
            // Abaikan URL tidak valid.
          }
        }
      }
    } catch {
      // JSON-LD tidak valid.
    }
  });

  $('a[href]').each((_, element) => {
    const href = $(element).attr('href');
    if (!href) return;

    let url: URL;
    try {
      url = new URL(href, base);
    } catch {
      return;
    }

    if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
    if (!isSameSite(url, base)) return;
    if (url.pathname === base.pathname && url.search === base.search) return;

    const text = ($(element).text() ?? '').trim().toLowerCase();
    const rel = ($(element).attr('rel') ?? '').toLowerCase();

    const pageParam =
      url.searchParams.get('page') ??
      url.searchParams.get('p') ??
      url.searchParams.get('start') ??
      url.searchParams.get('offset');

    if (
      rel.includes('next') ||
      /^(next|berikutnya|selanjutnya|next page|lanjut|›|»)/i.test(text) ||
      (pageParam !== null && url.pathname === base.pathname)
    ) {
      nextPages.push(url.toString());
      return;
    }

    if (looksLikeJobDetail(url)) {
      jobLinks.push(url.toString());
    }
  });

  return {
    jobLinks: dedupeUrls(jobLinks),
    nextPages: dedupeUrls(nextPages),
  };
}