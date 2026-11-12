export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function uniqueSlug(base: string, suffixLength = 6): string {
  const suffix = Math.random()
    .toString(36)
    .slice(2, 2 + suffixLength);
  return `${base || 'item'}-${suffix}`;
}

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(value: string): string[] {
  const stopWords = new Set([
    'dan',
    'atau',
    'the',
    'and',
    'for',
    'di',
    'ke',
    'of',
    'staff',
    'lowongan',
    'kerja',
    'full',
    'time',
    'part',
  ]);
  return normalizeText(value)
    .split(' ')
    .filter((token) => token.length > 2 && !stopWords.has(token));
}

export function jaccardSimilarity(a: string, b: string): number {
  const setA = new Set(tokenize(a));
  const setB = new Set(tokenize(b));
  if (setA.size === 0 || setB.size === 0) {
    return normalizeText(a) === normalizeText(b) ? 1 : 0;
  }
  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function duplicateScore(
  first: { title: string; companyName: string; city: string },
  second: { title: string; companyName: string; city: string },
): number {
  const titleScore = jaccardSimilarity(first.title, second.title);
  const companyScore =
    normalizeText(first.companyName) === normalizeText(second.companyName) ? 1 : 0;
  const cityScore = normalizeText(first.city) === normalizeText(second.city) ? 1 : 0;
  return Number((titleScore * 0.6 + companyScore * 0.25 + cityScore * 0.15).toFixed(3));
}

export function splitList(value: string | undefined | null): string[] {
  if (!value) return [];
  return value
    .split(/\r?\n|\||;/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseOptionalInt(
  value: string | number | null | undefined,
): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const text = typeof value === 'string' ? value : String(value);
  const cleaned = text.replace(/[^\d-]/g, '');
  if (cleaned === '' || cleaned === '-') return undefined;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) return undefined;
  return Math.round(parsed);
}

export function parseOptionalDate(
  value: string | number | Date | null | undefined,
): Date | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const parsed = value instanceof Date ? value : new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}
