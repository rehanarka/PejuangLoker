import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
}

function pageHref(
  basePath: string,
  page: number,
  searchParams: Record<string, string | undefined>,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value) params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export function Pagination({
  page,
  totalPages,
  basePath,
  searchParams = {},
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const pages = Array.from(
    { length: Math.min(5, totalPages) },
    (_, index) => start + index,
  ).filter((value) => value >= 1 && value <= totalPages);

  const linkClass =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-full border border-border bg-card px-2.5 text-sm font-medium transition hover:-translate-y-px hover:bg-muted";

  return (
    <nav aria-label="Navigasi halaman" className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link
          href={pageHref(basePath, page - 1, searchParams)}
          className={linkClass}
          aria-label="Halaman sebelumnya"
          rel="prev"
        >
          <ChevronLeft className="size-4" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={cn(linkClass, "pointer-events-none opacity-40")}
        >
          <ChevronLeft className="size-4" />
        </span>
      )}

      {pages.map((value) => (
        <Link
          key={value}
          href={pageHref(basePath, value, searchParams)}
          aria-current={value === page ? "page" : undefined}
          className={cn(
            linkClass,
            value === page && "border-primary bg-primary text-primary-foreground hover:bg-primary",
          )}
        >
          {value}
        </Link>
      ))}

      {page < totalPages ? (
        <Link
          href={pageHref(basePath, page + 1, searchParams)}
          className={linkClass}
          aria-label="Halaman berikutnya"
          rel="next"
        >
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={cn(linkClass, "pointer-events-none opacity-40")}
        >
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
