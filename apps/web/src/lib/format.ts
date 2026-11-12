const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const relativeFormatter = new Intl.RelativeTimeFormat("id-ID", {
  numeric: "auto",
});

const numberFormatter = new Intl.NumberFormat("id-ID");

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "-";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "-";
  return dateFormatter.format(date);
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "-";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "-";
  return dateTimeFormatter.format(date);
}

export function formatRelative(value: string | Date | null | undefined): string {
  if (!value) return "-";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "-";

  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 60 * 60 * 24 * 365],
    ["month", 60 * 60 * 24 * 30],
    ["week", 60 * 60 * 24 * 7],
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
  ];

  for (const [unit, seconds] of units) {
    if (Math.abs(diffSeconds) >= seconds) {
      return relativeFormatter.format(Math.round(diffSeconds / seconds), unit);
    }
  }
  return "baru saja";
}

const compactFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 1,
});

function compactRupiah(value: number): string {
  if (value >= 1_000_000_000) {
    return `${compactFormatter.format(value / 1_000_000_000)} M`;
  }
  if (value >= 1_000_000) {
    return `${compactFormatter.format(value / 1_000_000)} jt`;
  }
  if (value >= 1_000) {
    return `${compactFormatter.format(value / 1_000)} rb`;
  }
  return numberFormatter.format(value);
}

export function formatSalary(
  min: number | null | undefined,
  max: number | null | undefined,
  currency = "IDR",
  visible = true,
): string {
  if (!visible) return "Gaji tidak ditampilkan";
  if (min == null && max == null) return "Gaji tidak dicantumkan";
  const prefix = currency === "IDR" ? "Rp" : currency;

  if (min != null && max != null) {
    if (min === max) return `${prefix} ${compactRupiah(min)}`;
    return `${prefix} ${compactRupiah(min)} – ${compactRupiah(max)}`;
  }
  if (min != null) return `Mulai ${prefix} ${compactRupiah(min)}`;
  return `Hingga ${prefix} ${compactRupiah(max as number)}`;
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function isDeadlineSoon(deadline: string | null | undefined): boolean {
  if (!deadline) return false;
  const diff = new Date(deadline).getTime() - Date.now();
  return diff > 0 && diff < 3 * 24 * 60 * 60 * 1000;
}

export function isExpired(deadline: string | null | undefined): boolean {
  if (!deadline) return false;
  return new Date(deadline).getTime() < Date.now();
}
