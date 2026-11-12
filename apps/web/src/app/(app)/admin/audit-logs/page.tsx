import type { Metadata } from "next";
import Link from "next/link";
import { RotateCcw, ScrollText, Search } from "lucide-react";
import type { AuditLogRecord, Paginated } from "@pejuang-loker/shared";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { formatDateTime } from "@/lib/format";
import { buildQuery, serverFetch } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Audit Log",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(params: SearchParams, key: string): string {
  const value = params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function metadataPreview(metadata: Record<string, unknown> | null): string {
  if (!metadata) return "—";
  const text = JSON.stringify(metadata);
  return text.length > 100 ? `${text.slice(0, 100)}…` : text;
}

export default async function AdminAuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const actor = first(params, "actor");
  const action = first(params, "action");
  const entityType = first(params, "entityType");
  const page = Math.max(1, Number(first(params, "page")) || 1);

  const logs = await serverFetch<Paginated<AuditLogRecord>>(
    `/admin/audit-logs${buildQuery({ actor, action, entityType, page, perPage: 20 })}`,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Audit log"
        description="Riwayat tindakan sensitif: perubahan lowongan, impor, merge duplikat, dan tindakan admin lain."
      />

      <form
        action="/admin/audit-logs"
        method="get"
        className="grid gap-2 rounded-xl border border-border bg-card p-4 shadow-card sm:grid-cols-[1fr_1fr_1fr_auto_auto]"
      >
        <div>
          <label htmlFor="audit-actor" className="sr-only">Aktor</label>
          <Input id="audit-actor" name="actor" defaultValue={actor} placeholder="Email aktor" />
        </div>
        <div>
          <label htmlFor="audit-action" className="sr-only">Aksi</label>
          <Input id="audit-action" name="action" defaultValue={action} placeholder="Aksi, mis. job.create" />
        </div>
        <div>
          <label htmlFor="audit-entity" className="sr-only">Entitas</label>
          <Input id="audit-entity" name="entityType" defaultValue={entityType} placeholder="Entitas, mis. Job" />
        </div>
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
        >
          <Search className="size-4" /> Filter
        </button>
        <Link
          href="/admin/audit-logs"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm font-medium transition hover:bg-muted"
        >
          <RotateCcw className="size-4" /> Reset
        </Link>
      </form>

      <p className="text-sm text-muted-foreground">
        {logs.meta.total} aktivitas tercatat.
      </p>

      {logs.data.length > 0 ? (
        <>
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-xs">
                <thead className="border-b border-border bg-muted/60 text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">Waktu</th>
                    <th scope="col" className="px-4 py-3 font-medium">Aktor</th>
                    <th scope="col" className="px-4 py-3 font-medium">Aksi</th>
                    <th scope="col" className="px-4 py-3 font-medium">Entitas</th>
                    <th scope="col" className="px-4 py-3 font-medium">Metadata</th>
                    <th scope="col" className="px-4 py-3 font-medium">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {logs.data.map((log) => (
                    <tr key={log.id} className="align-top">
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                        {formatDateTime(log.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="block max-w-48 truncate">
                          {log.actorEmail ?? "sistem"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px]">
                          {log.action}
                        </code>
                      </td>
                      <td className="px-4 py-3">
                        <span className="block font-medium">{log.entityType}</span>
                        <span className="block max-w-48 truncate text-[11px] text-muted-foreground">
                          {log.entityId ?? "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="block max-w-64 truncate font-mono text-[11px] text-muted-foreground"
                          title={
                            log.metadata ? JSON.stringify(log.metadata, null, 2) : undefined
                          }
                        >
                          {metadataPreview(log.metadata)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{log.ip ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination
            page={logs.meta.page}
            totalPages={logs.meta.totalPages}
            basePath="/admin/audit-logs"
            searchParams={{ actor, action, entityType }}
          />
        </>
      ) : (
        <EmptyState
          icon={<ScrollText className="size-5" />}
          title="Belum ada aktivitas yang cocok"
          description="Coba hapus filter atau lakukan tindakan admin untuk mulai mencatat audit."
          action={
            <Link
              href="/admin/audit-logs"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium transition hover:bg-muted"
            >
              Reset filter
            </Link>
          }
        />
      )}
    </div>
  );
}
