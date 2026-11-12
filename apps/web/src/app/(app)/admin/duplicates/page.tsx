import type { Metadata } from "next";
import Link from "next/link";
import { CopyCheck, ExternalLink, MapPin, Wallet } from "lucide-react";
import type {
  DuplicateCandidateRecord,
  DuplicateStatus,
  JobSummary,
  Paginated,
} from "@pejuang-loker/shared";
import { DuplicateActions } from "@/components/admin/duplicate-actions";
import { CompanyAvatar } from "@/components/jobs/company-avatar";
import { JobStatusBadge } from "@/components/jobs/job-status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { formatRelative, formatSalary } from "@/lib/format";
import { DUPLICATE_STATUS_LABELS } from "@/lib/labels";
import { buildQuery, serverFetch } from "@/lib/server-api";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Review Duplikat",
};

type SearchParams = Record<string, string | string[] | undefined>;
const STATUSES: DuplicateStatus[] = ["PENDING", "MERGED", "IGNORED"];

function first(params: SearchParams, key: string): string {
  const value = params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function JobMiniCard({ job }: { job: JobSummary }) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4">
      <div className="flex items-start gap-3">
        <CompanyAvatar name={job.company.name} logoUrl={job.company.logoUrl} className="size-9" />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm font-semibold">{job.title}</p>
          <p className="truncate text-xs text-muted-foreground">{job.company.name}</p>
        </div>
        <JobStatusBadge status={job.status} />
      </div>
      <div className="mt-3 space-y-1 text-xs text-muted-foreground">
        <p className="flex items-center gap-1.5">
          <MapPin className="size-3.5" />
          {job.locationCity}
          {job.locationProvince ? `, ${job.locationProvince}` : ""}
        </p>
        <p className="flex items-center gap-1.5">
          <Wallet className="size-3.5" />
          {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.isSalaryVisible)}
        </p>
        <p>
          Dipublikasikan{" "}
          {job.publishedAt ? formatRelative(job.publishedAt) : "belum tercatat"}
        </p>
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-xs">
        <Link
          href={`/admin/jobs/${job.id}`}
          className="font-medium text-primary hover:underline"
        >
          Edit lowongan
        </Link>
        <Link
          href={`/jobs/${job.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
        >
          Lihat publik <ExternalLink className="size-3" />
        </Link>
      </div>
    </div>
  );
}

export default async function AdminDuplicatesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const statusParam = first(params, "status");
  const status = STATUSES.includes(statusParam as DuplicateStatus)
    ? (statusParam as DuplicateStatus)
    : "PENDING";
  const page = Math.max(1, Number(first(params, "page")) || 1);

  const duplicates = await serverFetch<Paginated<DuplicateCandidateRecord>>(
    `/admin/duplicates${buildQuery({ status, page, perPage: 6 })}`,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Review duplikat"
        description="Kandidat duplikat tidak digabung otomatis. Bandingkan dua record, lalu pilih yang dipertahankan atau abaikan."
      />

      <div className="flex flex-wrap gap-2">
        {STATUSES.map((value) => (
          <Link
            key={value}
            href={`/admin/duplicates?status=${value}`}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition",
              status === value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-muted",
            )}
          >
            {DUPLICATE_STATUS_LABELS[value]}
          </Link>
        ))}
      </div>

      <p className="text-sm text-muted-foreground">
        {duplicates.meta.total} kandidat dengan status{" "}
        {DUPLICATE_STATUS_LABELS[status].toLowerCase()}.
      </p>

      {duplicates.data.length > 0 ? (
        <>
          <div className="space-y-4">
            {duplicates.data.map((candidate) => (
              <article
                key={candidate.id}
                className="rounded-xl border border-border bg-card p-5 shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                  <div>
                    <p className="text-sm font-semibold">
                      Skor kemiripan{" "}
                      <span className="text-warning">
                        {Math.round(candidate.score * 100)}%
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Dibuat {formatRelative(candidate.createdAt)} · {DUPLICATE_STATUS_LABELS[candidate.status]}
                    </p>
                  </div>
                  {candidate.status === "PENDING" ? (
                    <DuplicateActions
                      candidateId={candidate.id}
                      primaryJobId={candidate.primaryJob.id}
                      secondaryJobId={candidate.secondaryJob.id}
                      primaryTitle={candidate.primaryJob.title}
                      secondaryTitle={candidate.secondaryJob.title}
                    />
                  ) : null}
                </div>

                <div className="mt-4 grid gap-3 lg:grid-cols-2">
                  <div>
                    <p className="mb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                      Record A · lebih lama
                    </p>
                    <JobMiniCard job={candidate.primaryJob} />
                  </div>
                  <div>
                    <p className="mb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                      Record B · lebih baru
                    </p>
                    <JobMiniCard job={candidate.secondaryJob} />
                  </div>
                </div>
              </article>
            ))}
          </div>

          <Pagination
            page={duplicates.meta.page}
            totalPages={duplicates.meta.totalPages}
            basePath="/admin/duplicates"
            searchParams={{ status }}
          />
        </>
      ) : (
        <EmptyState
          icon={<CopyCheck className="size-5" />}
          title={`Tidak ada kandidat ${DUPLICATE_STATUS_LABELS[status].toLowerCase()}`}
          description="Antrean review untuk status ini sedang kosong."
        />
      )}

      <p className="text-xs text-muted-foreground">
        Menggabungkan akan mengarsipkan lowongan yang tidak dipertahankan dan
        memindahkan sumbernya ke lowongan yang dipilih. Aplikasi dan lowongan tersimpan
        tidak dipindahkan otomatis.
      </p>
    </div>
  );
}
