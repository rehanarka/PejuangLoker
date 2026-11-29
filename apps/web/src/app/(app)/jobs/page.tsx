import type { Metadata } from "next";
import Link from "next/link";
import { BriefcaseBusiness, SearchX } from "lucide-react";
import type {
  CategoryOption,
  JobSummary,
  LocationOption,
  Paginated,
} from "@pejuang-loker/shared";
import { JobCard } from "@/components/jobs/job-card";
import { JobFilters } from "@/components/jobs/job-filters";
import { PreferencesDialog } from "@/components/jobs/preferences-dialog";
import { SearchBar } from "@/components/jobs/search-bar";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { buildQuery, getSession, serverFetch } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Lowongan",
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
    <div className="space-y-4">
      <PageHeader
        eyebrow="Portal lowongan"
        title="Lowongan"
        description="Cari lowongan dari sumber yang jelas. Hasil scraping langsung aktif dan selalu menyimpan sumber asli."
      />

      <Alert variant="info">
        Lowongan diambil dari sumber yang mengizinkan. Laporkan lowongan jika
        informasinya tidak sesuai.
      </Alert>

      <div className="flex justify-end">
        {session ? (
          <PreferencesDialog profile={session.profile} />
        ) : (
          <Link
            href="/login"
            className="inline-flex h-10 items-center rounded-full border border-border bg-card px-4 text-sm font-semibold transition hover:-translate-y-px hover:bg-muted"
          >
            Masuk untuk atur preferensi
          </Link>
        )}
      </div>

      <SearchBar
        key={`${q}|${location}|${workMode}`}
        locations={locations}
        initialQ={q}
        initialLocation={location}
        initialWorkMode={workMode}
      />

      <JobFilters key={query} categories={categories} locations={locations} />

      <Card>
        <CardHeader className="flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>Daftar lowongan</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              {q ? `“${q}” · ` : ""}
              {location ? `${location} · ` : ""}
              {jobs.meta.total} hasil
            </p>
          </div>
          <p className="shrink-0 text-xs text-muted-foreground">
            Halaman {jobs.meta.page} dari {jobs.meta.totalPages}
          </p>
        </CardHeader>
        <CardContent>
          {jobs.data.length > 0 ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:-translate-y-px hover:bg-primary/90"
                  >
                    <BriefcaseBusiness className="size-4" /> Hapus semua filter
                  </Link>
                ) : null
              }
              className="border-0 bg-transparent py-10"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
