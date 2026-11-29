import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  CopyCheck,
  FileUp,
  Globe2,
  ScrollText,
  Users,
} from "lucide-react";
import type {
  AdminStats,
  AuditLogRecord,
  DuplicateCandidateRecord,
  ImportBatchRecord,
  Paginated,
} from "@pejuang-loker/shared";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { formatDateTime, formatNumber, formatRelative } from "@/lib/format";
import { DUPLICATE_STATUS_LABELS, IMPORT_STATUS_LABELS } from "@/lib/labels";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Ringkasan Admin",
};

export default async function AdminOverviewPage() {
  const [stats, duplicates, imports, auditLogs] = await Promise.all([
    serverFetch<AdminStats>("/admin/stats"),
    serverFetch<Paginated<DuplicateCandidateRecord>>(
      "/admin/duplicates?status=PENDING&perPage=3",
    ),
    serverFetch<ImportBatchRecord[]>("/admin/imports"),
    serverFetch<Paginated<AuditLogRecord>>("/admin/audit-logs?perPage=5"),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Ringkasan operasional"
        description="Pantau kualitas katalog, antrean moderasi, impor, duplikasi, dan aktivitas sensitif."
        actions={
          <>
            <Link
              href="/admin/jobs"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
            >
              <BriefcaseBusiness className="size-4" /> Kelola lowongan
            </Link>
            <Link
              href="/admin/sources"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium transition hover:bg-muted"
            >
              <Globe2 className="size-4" /> Sumber scraping
            </Link>
            <Link
              href="/admin/imports"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium transition hover:bg-muted"
            >
              <FileUp className="size-4" /> Impor CSV
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total lowongan"
          value={formatNumber(stats.totalJobs)}
          icon={<BriefcaseBusiness className="size-4" />}
          hint={`${formatNumber(stats.activeJobs)} aktif`}
          href="/admin/jobs"
        />
        <StatCard
          label="Menunggu moderasi"
          value={formatNumber(stats.pendingReview)}
          icon={<AlertTriangle className="size-4" />}
          hint="Perlu ditinjau sebelum aktif"
          href="/admin/jobs?status=PENDING_REVIEW"
        />
        <StatCard
          label="Duplikat pending"
          value={formatNumber(stats.pendingDuplicates)}
          icon={<CopyCheck className="size-4" />}
          hint="Jangan auto-merge tanpa review"
          href="/admin/duplicates"
        />
        <StatCard
          label="Kedaluwarsa"
          value={formatNumber(stats.expiredJobs)}
          icon={<ScrollText className="size-4" />}
          hint="Perlu pemeriksaan ulang"
          href="/admin/jobs?status=EXPIRED"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-card">
          <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
            <Building2 className="size-4" />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">Perusahaan</p>
            <p className="font-semibold">{formatNumber(stats.companies)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-card">
          <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
            <Users className="size-4" />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">Pengguna</p>
            <p className="font-semibold">{formatNumber(stats.users)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-card">
          <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
            <ClipboardList className="size-4" />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">Lamaran dicatat</p>
            <p className="font-semibold">{formatNumber(stats.applications)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-card">
          <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
            <FileUp className="size-4" />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">Batch impor</p>
            <p className="font-semibold">{formatNumber(stats.importBatches)}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Kandidat duplikat</CardTitle>
            <Link
              href="/admin/duplicates"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Review semua <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {duplicates.data.length > 0 ? (
              <ul className="space-y-3">
                {duplicates.data.map((candidate) => (
                  <li
                    key={candidate.id}
                    className="rounded-lg border border-border bg-muted/40 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-warning">
                        Skor kemiripan {Math.round(candidate.score * 100)}%
                      </p>
                      <span className="text-[10px] text-muted-foreground">
                        {DUPLICATE_STATUS_LABELS[candidate.status]}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-sm font-medium">
                      {candidate.primaryJob.title}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      vs. {candidate.secondaryJob.title} ·{" "}
                      {candidate.primaryJob.company.name}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={<CopyCheck className="size-5" />}
                title="Tidak ada kandidat duplikat"
                description="Antrean review duplikat sedang kosong."
                className="border-0 bg-transparent py-8"
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Impor terakhir</CardTitle>
            <Link
              href="/admin/imports"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Buka import center <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {imports.length > 0 ? (
              <ul className="divide-y divide-border">
                {imports.slice(0, 4).map((batch) => (
                  <li
                    key={batch.id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {batch.filename}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {IMPORT_STATUS_LABELS[batch.status]} ·{" "}
                        {batch.importedRows}/{batch.totalRows} terimpor
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {formatRelative(batch.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={<FileUp className="size-5" />}
                title="Belum ada impor"
                description="Unggah CSV untuk memulai impor lowongan."
                className="border-0 bg-transparent py-8"
              />
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Aktivitas terbaru</CardTitle>
          <Link
            href="/admin/audit-logs"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Audit log <ArrowRight className="size-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {auditLogs.data.length > 0 ? (
            <ul className="divide-y divide-border">
              {auditLogs.data.map((log) => (
                <li
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                        {log.action}
                      </span>{" "}
                      {log.entityType}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {log.actorEmail ?? "sistem"} · {log.entityId ?? "-"}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-muted-foreground">
                    {formatDateTime(log.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<ScrollText className="size-5" />}
              title="Belum ada aktivitas"
              description="Tindakan admin akan tercatat di sini."
              className="border-0 bg-transparent py-8"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
