import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList, Filter, Search } from "lucide-react";
import {
  APPLICATION_STATUSES,
  type ApplicationRecord,
  type ApplicationStatus,
} from "@pejuang-loker/shared";
import { ApplicationCard } from "@/components/applications/application-card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { APPLICATION_STATUS_LABELS } from "@/lib/labels";
import { serverFetch } from "@/lib/server-api";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Lamaran Saya",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(params: SearchParams, key: string): string {
  const value = params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const statusParam = first(params, "status");
  const activeStatus = APPLICATION_STATUSES.includes(
    statusParam as ApplicationStatus,
  )
    ? (statusParam as ApplicationStatus)
    : null;

  const applications = await serverFetch<ApplicationRecord[]>("/me/applications");
  const filtered = activeStatus
    ? applications.filter((application) => application.status === activeStatus)
    : applications;

  const counts = new Map<ApplicationStatus, number>();
  for (const application of applications) {
    counts.set(application.status, (counts.get(application.status) ?? 0) + 1);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My Career"
        title="Lamaran saya"
        description="Catat dan perbarui progres lamaranmu. Data ini privat dan tidak dibagikan ke perusahaan."
        actions={
          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
          >
            <Search className="size-4" /> Cari lowongan
          </Link>
        }
      />

      {applications.length > 0 ? (
        <div className="scrollbar-thin -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <Link
            href="/applications"
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition",
              !activeStatus
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-muted",
            )}
          >
            Semua
            <span className="rounded-full bg-black/10 px-1.5 text-[10px] font-bold dark:bg-white/15">
              {applications.length}
            </span>
          </Link>
          {APPLICATION_STATUSES.map((status) => (
            <Link
              key={status}
              href={`/applications?status=${status}`}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                activeStatus === status
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-muted",
              )}
            >
              {APPLICATION_STATUS_LABELS[status]}
              <span className="rounded-full bg-black/10 px-1.5 text-[10px] font-bold dark:bg-white/15">
                {counts.get(status) ?? 0}
              </span>
            </Link>
          ))}
        </div>
      ) : null}

      {applications.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="size-5" />}
          title="Belum ada lamaran yang dicatat"
          description="Buka detail lowongan, lalu pilih “Catat lamaran” untuk mulai memantau status dan menyimpan catatan pribadi."
          action={
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
            >
              <Search className="size-4" /> Cari lowongan
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Filter className="size-5" />}
          title={`Tidak ada lamaran berstatus ${
            activeStatus ? APPLICATION_STATUS_LABELS[activeStatus] : "ini"
          }`}
          description="Pilih status lain atau tampilkan semua lamaran."
          action={
            <Link
              href="/applications"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium transition hover:bg-muted"
            >
              Tampilkan semua
            </Link>
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {filtered.length} lamaran ditampilkan.
          </p>
          <div className="grid gap-4 xl:grid-cols-2">
            {filtered.map((application, index) => (
              <ApplicationCard
                key={application.id}
                application={application}
                index={index}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
