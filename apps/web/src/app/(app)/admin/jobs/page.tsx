import type { Metadata } from "next";
import Link from "next/link";
import { BriefcaseBusiness, Filter, RotateCcw, Search } from "lucide-react";
import {
  JOB_STATUSES,
  type AdminCompanyOption,
  type CategoryOption,
  type JobStatus,
  type JobSummary,
  type Paginated,
} from "@pejuang-loker/shared";
import { AdminJobActions } from "@/components/admin/admin-job-actions";
import { CreateJobDialog } from "@/components/admin/create-job-dialog";
import { JobStatusBadge } from "@/components/jobs/job-status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { formatRelative } from "@/lib/format";
import { JOB_STATUS_LABELS } from "@/lib/labels";
import { buildQuery, serverFetch } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Kelola Lowongan",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(params: SearchParams, key: string): string {
  const value = params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function AdminJobsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = first(params, "q");
  const statusParam = first(params, "status");
  const status = JOB_STATUSES.includes(statusParam as JobStatus)
    ? (statusParam as JobStatus)
    : "";
  const page = Math.max(1, Number(first(params, "page")) || 1);

  const [jobs, companies, categories] = await Promise.all([
    serverFetch<Paginated<JobSummary>>(
      `/admin/jobs${buildQuery({ q, status, page, perPage: 10 })}`,
    ),
    serverFetch<AdminCompanyOption[]>("/admin/companies"),
    serverFetch<CategoryOption[]>("/categories"),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Kelola lowongan"
        description="Buat, tinjau, ubah status, dan arsipkan lowongan. Tindakan penting tercatat di audit log."
        actions={<CreateJobDialog companies={companies} categories={categories} />}
      />

      <form
        action="/admin/jobs"
        method="get"
        className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 shadow-card sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <label htmlFor="admin-job-search" className="sr-only">
            Cari lowongan
          </label>
          <Input
            id="admin-job-search"
            name="q"
            defaultValue={q}
            placeholder="Cari judul atau perusahaan"
            className="pl-9"
          />
        </div>
        <div className="sm:w-52">
          <label htmlFor="admin-job-status" className="sr-only">
            Status
          </label>
          <Select id="admin-job-status" name="status" defaultValue={status}>
            <option value="">Semua status</option>
            {JOB_STATUSES.map((value) => (
              <option key={value} value={value}>
                {JOB_STATUS_LABELS[value]}
              </option>
            ))}
          </Select>
        </div>
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
        >
          <Filter className="size-4" /> Terapkan
        </button>
        <Link
          href="/admin/jobs"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm font-medium transition hover:bg-muted"
        >
          <RotateCcw className="size-4" /> Reset
        </Link>
      </form>

      <p className="text-sm text-muted-foreground">
        {jobs.meta.total} lowongan ditemukan
        {status ? ` dengan status ${JOB_STATUS_LABELS[status as JobStatus]}` : ""}.
      </p>

      {jobs.data.length > 0 ? (
        <>
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-sm">
                <thead className="border-b border-border bg-muted/60 text-left text-xs text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">Lowongan</th>
                    <th scope="col" className="px-4 py-3 font-medium">Lokasi</th>
                    <th scope="col" className="px-4 py-3 font-medium">Status</th>
                    <th scope="col" className="px-4 py-3 font-medium">Diperbarui</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {jobs.data.map((job) => (
                    <tr key={job.id} className="transition hover:bg-muted/40">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/jobs/${job.id}`}
                          className="block max-w-72 truncate font-medium hover:text-primary"
                        >
                          {job.title}
                        </Link>
                        <p className="max-w-72 truncate text-xs text-muted-foreground">
                          {job.company.name}
                          {job.category ? ` · ${job.category.name}` : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {job.locationCity}
                        {job.locationProvince ? `, ${job.locationProvince}` : ""}
                      </td>
                      <td className="px-4 py-3">
                        <JobStatusBadge status={job.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {formatRelative(job.publishedAt ?? job.lastCheckedAt)}
                      </td>
                      <td className="px-4 py-3">
                        <AdminJobActions job={job} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            page={jobs.meta.page}
            totalPages={jobs.meta.totalPages}
            basePath="/admin/jobs"
            searchParams={{ q, status }}
          />
        </>
      ) : (
        <EmptyState
          icon={<BriefcaseBusiness className="size-5" />}
          title={q || status ? "Tidak ada lowongan yang cocok" : "Belum ada lowongan"}
          description={
            q || status
              ? "Ubah kata kunci atau status filter, lalu terapkan kembali."
              : "Tambahkan lowongan manual atau impor CSV untuk mulai mengisi katalog."
          }
          action={
            <Link
              href="/admin/imports"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
            >
              Import CSV
            </Link>
          }
        />
      )}
    </div>
  );
}
