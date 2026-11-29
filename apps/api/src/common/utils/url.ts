import { BadRequestException } from '@nestjs/common';

const DEFAULT_BLOCKED_HOSTS = [
  'linkedin.com',
  'jobstreet.co.id',
  'jobstreet.com',
  'glints.com',
];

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
  if (
    octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)
  ) {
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

export function isPrivateHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');

  if (
    host === 'localhost' ||
    host === 'localhost.localdomain' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }

  if (host.includes(':')) {
    return (
      host === '::1' ||
      host.startsWith('fc') ||
      host.startsWith('fd') ||
      host.startsWith('fe80') ||
      host === '::'
    );
  }

  return isPrivateIpv4(host);
}

export function assertScrapeUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new BadRequestException('URL tidak valid.');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new BadRequestException('URL harus menggunakan http atau https.');
  }

  if (url.username || url.password) {
    throw new BadRequestException('URL tidak boleh menyertakan kredensial.');
  }

  if (url.port && url.port !== '80' && url.port !== '443') {
    throw new BadRequestException('Port URL harus 80 atau 443.');
  }

  const host = url.hostname.toLowerCase();

  if (isPrivateHostname(host)) {
    throw new BadRequestException(
      'URL mengarah ke alamat privat dan tidak diizinkan.',
    );
  }

  const blocked = blockedHosts().find(
    (item) => host === item || host.endsWith(`.${item}`),
  );
  if (blocked) {
    throw new BadRequestException(
      `${blocked} tidak mengizinkan scraping. Gunakan API resmi atau impor manual dengan izin.`,
    );
  }

  url.hash = '';
  return url.toString();
}
