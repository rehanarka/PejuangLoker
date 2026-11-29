"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Flag, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import type { JobReportRecord, JobReportStatus } from "@pejuang-loker/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { apiFetch, errorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/format";

const STATUS_LABELS: Record<JobReportStatus, string> = {
  PENDING: "Menunggu",
  REVIEWED: "Selesai",
  DISMISSED: "Diabaikan",
};

export function JobReportsManager({ reports }: { reports: JobReportRecord[] }) {
  const [pending, setPending] = useState<string | null>(null);
  const router = useRouter();

  async function update(id: string, status: JobReportStatus) {
    setPending(id);
    try {
      await apiFetch(`/admin/job-reports/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success("Status laporan diperbarui.");
      router.refresh();
    } catch (caught) {
      toast.error(errorMessage(caught));
    } finally {
      setPending(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Flag className="size-4 text-primary" /> Laporan loker
        </CardTitle>
      </CardHeader>
      <CardContent>
        {reports.length === 0 ? (
          <EmptyState
            icon={<Flag className="size-5" />}
            title="Belum ada laporan"
            description="Laporan dari pengguna akan muncul di sini."
            className="border-0 bg-transparent py-8"
          />
        ) : (
          <div className="divide-y divide-border">
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 lg:flex-row lg:items-start"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/jobs/${report.job.slug}`}
                      className="truncate text-sm font-semibold hover:text-primary"
                    >
                      {report.job.title}
                    </Link>
                    <Badge>{STATUS_LABELS[report.status]}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {report.job.company.name} · {report.reason}
                  </p>
                  {report.note ? (
                    <p className="mt-2 rounded-lg bg-surface-soft px-3 py-2 text-xs text-muted-foreground">
                      {report.note}
                    </p>
                  ) : null}
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    {report.reporterEmail ?? "anonim"} ·{" "}
                    {formatDateTime(report.createdAt)}
                  </p>
                </div>

                {report.status === "PENDING" ? (
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={pending !== null}
                      onClick={() => update(report.id, "REVIEWED")}
                    >
                      {pending === report.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Check className="size-3.5" />
                      )}
                      Selesai
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={pending !== null}
                      onClick={() => update(report.id, "DISMISSED")}
                    >
                      <X className="size-3.5" /> Abaikan
                    </Button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
