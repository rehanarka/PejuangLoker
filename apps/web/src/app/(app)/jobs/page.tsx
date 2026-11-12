import type { Metadata } from "next";
import Link from "next/link";
import { BriefcaseBusiness, CheckCircle2, SearchX, ShieldCheck } from "lucide-react";
import type {
  CategoryOption,
  JobSummary,
  LocationOption,
  Paginated,
} from "@pejuang-loker/shared";
import { JobCard } from "@/components/jobs/job-card";
import { JobFilters } from "@/components/jobs/job-filters";
import { SearchBar } from "@/components/jobs/search-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { buildQuery, getSession, serverFetch } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Cari Lowongan",
  description:
    "Temukan lowongan kerja dari berbagai kota di seluruh Indonesia dengan sumber yang jelas.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(params: SearchParams, key: string): string {
  const value = params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = first(params, "q");
  const location = first(params, "location");
  const category = first(params, "category");
  const workMode = first(params, "workMode");
  const employmentType = first(params, "employmentType");
  const experienceLevel = first(params, "experienceLevel");
  const salaryMin = first(params, "salaryMin");
  const postedWithin = first(params, "postedWithin");
  const sort = first(params, "sort") || "newest";
  const page = Math.max(1, Number(first(params, "page")) || 1);
  const perPage = 9;

  const query = buildQuery({
    q,
    location,
    category,
    workMode,
    employmentType,
    experienceLevel,
    salaryMin,
    postedWithin,
    sort,
    page,
    perPage,
  });

  const [jobs, categories, locations, session] = await Promise.all([
    serverFetch<Paginated<JobSummary>>(`/jobs${query}`),
    serverFetch<CategoryOption[]>("/categories"),
    serverFetch<LocationOption[]>("/locations"),
    getSession(),
  ]);

  const isAuthenticated = Boolean(session);
  const hasFilters = Boolean(
    q ||
      location ||
      category ||
      workMode ||
      employmentType ||
      experienceLevel ||
      salaryMin ||
      postedWithin,
  );

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-brand-950 px-5 py-7 text-white shadow-card sm:px-8 sm:py-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 size-72 rounded-full bg-brand-500/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/3 size-64 rounded-full bg-brand-300/10 blur-3xl"
        />
        <div className="relative max-w-3xl">
          <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-brand-300 uppercase">
            <ShieldCheck className="size-3.5" /> Portal lowongan · sumber jelas
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-balance sm:text-3xl">
            Lowongan kerja, informasi yang bisa kamu telusuri.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70">
            Setiap lowongan menampilkan sumber asli, tanggal publikasi, dan waktu
            pemeriksaan terakhir. Tidak ada gaji atau benefit yang dikarang.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/60">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-brand-300" /> Sumber tercatat
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-brand-300" /> Status diperiksa
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-brand-300" /> Tanpa klaim palsu
            </span>
          </div>
        </div>

        <div className="relative mt-5">
          <SearchBar
            key={`${q}|${location}|${workMode}`}
            locations={locations}
            initialQ={q}
            initialLocation={location}
            initialWorkMode={workMode}
          />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <JobFilters
          key={query}
          categories={categories}
          locations={locations}
        />

        <section aria-labelledby="job-results-heading" className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="job-results-heading" className="text-lg font-semibold">
                {q ? `Hasil untuk “${q}”` : "Lowongan untukmu"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {jobs.meta.total > 0
                  ? `${jobs.meta.total} lowongan ditemukan`
                  : "Belum ada lowongan yang cocok"}
                {location ? ` di ${location}` : ""}.
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              Halaman {jobs.meta.page} dari {jobs.meta.totalPages}
            </p>
          </div>

          {jobs.data.length > 0 ? (
            <>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {jobs.data.map((job, index) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    index={index}
                    isAuthenticated={isAuthenticated}
                  />
                ))}
              </div>
              <Pagination
                page={jobs.meta.page}
                totalPages={jobs.meta.totalPages}
                basePath="/jobs"
                searchParams={{
                  q,
                  location,
                  category,
                  workMode,
                  employmentType,
                  experienceLevel,
                  salaryMin,
                  postedWithin,
                  sort,
                }}
              />
            </>
          ) : (
            <div className="mt-4">
              <EmptyState
                icon={<SearchX className="size-5" />}
                title="Belum ada lowongan yang cocok"
                description={
                  hasFilters
                    ? "Coba ubah kata kunci, pilih lokasi lain, atau hapus beberapa filter."
                    : "Belum ada lowongan aktif di katalog. Admin dapat menambahkan lowongan lewat panel admin atau impor CSV."
                }
                action={
                  hasFilters ? (
                    <Link
                      href="/jobs"
                      className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
                    >
                      <BriefcaseBusiness className="size-4" /> Hapus semua filter
                    </Link>
                  ) : null
                }
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
