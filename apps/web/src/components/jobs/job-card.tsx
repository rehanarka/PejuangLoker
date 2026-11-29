import Link from "next/link";
import { Clock, MapPin, Wallet } from "lucide-react";
import type { JobSummary } from "@pejuang-loker/shared";
import { SaveJobButton } from "@/components/jobs/save-job-button";
import { CompanyAvatar } from "@/components/jobs/company-avatar";
import { JobStatusBadge } from "@/components/jobs/job-status-badge";
import { formatRelative, formatSalary, isDeadlineSoon } from "@/lib/format";
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LABELS,
  WORK_MODE_LABELS,
  pastelFor,
} from "@/lib/labels";
import { cn } from "@/lib/utils";

export function JobCard({
  job,
  index = 0,
  isAuthenticated = false,
}: {
  job: JobSummary;
  index?: number;
  isAuthenticated?: boolean;
}) {
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-card transition duration-200 hover:-translate-y-1 hover:border-brand-500/25 hover:shadow-popover",
        job.featured && "border-primary/20",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-1",
          pastelFor(index),
        )}
      />

      <div className="flex items-start gap-3">
        <CompanyAvatar name={job.company.name} logoUrl={job.company.logoUrl} />
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold leading-snug">
            <Link
              href={`/jobs/${job.slug}`}
              className="line-clamp-2 transition group-hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              {job.title}
            </Link>
          </h3>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            <Link href={`/companies/${job.company.slug}`} className="hover:text-foreground">
              {job.company.name}
            </Link>
            {job.category ? <span> · {job.category.name}</span> : null}
          </p>
        </div>
        {job.status !== "ACTIVE" ? (
          <JobStatusBadge status={job.status} className="shrink-0" />
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="rounded-full border border-border bg-surface-soft px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          {WORK_MODE_LABELS[job.workMode]}
        </span>
        <span className="rounded-full border border-border bg-surface-soft px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          {EMPLOYMENT_TYPE_LABELS[job.employmentType]}
        </span>
        <span className="rounded-full border border-border bg-surface-soft px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          {EXPERIENCE_LABELS[job.experienceLevel]}
        </span>
      </div>

      <div className="mt-3.5 space-y-1.5 text-xs text-muted-foreground">
        <p className="flex items-center gap-1.5">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {job.locationCity}
            {job.locationProvince ? `, ${job.locationProvince}` : ""}
          </span>
        </p>
        <p className="flex items-center gap-1.5">
          <Wallet className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {formatSalary(
              job.salaryMin,
              job.salaryMax,
              job.salaryCurrency,
              job.isSalaryVisible,
            )}
          </span>
        </p>
      </div>

      <div className="mt-auto flex items-end justify-between gap-3 pt-5">
        <div className="min-w-0 text-[11px] text-muted-foreground">
          <p className="flex items-center gap-1.5">
            <Clock className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {job.publishedAt
                ? `Dipublikasikan ${formatRelative(job.publishedAt)}`
                : "Tanggal publikasi belum tercatat"}
            </span>
          </p>
          <p className="mt-0.5 truncate">
            {job.lastCheckedAt
              ? `Diperiksa ${formatRelative(job.lastCheckedAt)}`
              : "Belum ada pemeriksaan"}
            {isDeadlineSoon(job.deadline) ? " · Tenggat dekat" : ""}
          </p>
        </div>
        <SaveJobButton
          jobId={job.id}
          initialSaved={Boolean(job.savedByMe)}
          isAuthenticated={isAuthenticated}
          compact
          className="shrink-0"
        />
      </div>
    </article>
  );
}
