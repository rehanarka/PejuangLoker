"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Archive,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Pencil,
  RefreshCw,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { JobStatus, JobSummary } from "@pejuang-loker/shared";
import { apiFetch, errorMessage } from "@/lib/api";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

const actionClass =
  "inline-flex size-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50";

export function AdminJobActions({ job }: { job: JobSummary }) {
  const [pending, setPending] = useState<string | null>(null);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const router = useRouter();

  async function setStatus(status: JobStatus) {
    setPending(status);
    try {
      await apiFetch(`/admin/jobs/${job.id}/status`, {
        method: "POST",
        body: JSON.stringify({ status }),
      });
      toast.success(`Status lowongan diubah ke ${status}.`);
      router.refresh();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setPending(null);
    }
  }

  async function markChecked() {
    setPending("check");
    try {
      await apiFetch(`/admin/jobs/${job.id}/check`, { method: "POST" });
      toast.success("Waktu pemeriksaan diperbarui.");
      router.refresh();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="flex items-center justify-end gap-1.5">
      <Link
        href={`/admin/jobs/${job.id}`}
        className={actionClass}
        aria-label={`Edit ${job.title}`}
        title="Edit"
      >
        <Pencil className="size-3.5" />
      </Link>
      {job.status === "ACTIVE" ? (
        <Link
          href={`/jobs/${job.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className={actionClass}
          aria-label={`Lihat halaman publik ${job.title}`}
          title="Lihat publik"
        >
          <ExternalLink className="size-3.5" />
        </Link>
      ) : null}
      <button
        type="button"
        onClick={markChecked}
        disabled={pending !== null}
        className={actionClass}
        aria-label={`Tandai ${job.title} sudah diperiksa`}
        title="Tandai diperiksa"
      >
        {pending === "check" ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <RefreshCw className="size-3.5" />
        )}
      </button>

      {job.status === "ACTIVE" ? (
        <button
          type="button"
          onClick={() => setStatus("CLOSED")}
          disabled={pending !== null}
          className={actionClass}
          aria-label={`Tutup ${job.title}`}
          title="Tutup lowongan"
        >
          {pending === "CLOSED" ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <XCircle className="size-3.5" />
          )}
        </button>
      ) : job.status === "REJECTED" ? (
        <button
          type="button"
          onClick={() => setStatus("PENDING_REVIEW")}
          disabled={pending !== null}
          className={actionClass}
          aria-label={`Ajukan ulang ${job.title}`}
          title="Ajukan ulang untuk moderasi"
        >
          {pending === "PENDING_REVIEW" ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <RotateCcw className="size-3.5" />
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setStatus("ACTIVE")}
          disabled={pending !== null}
          className={actionClass}
          aria-label={`Aktifkan ${job.title}`}
          title="Aktifkan"
        >
          {pending === "ACTIVE" ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <CheckCircle2 className="size-3.5" />
          )}
        </button>
      )}

      {job.status !== "ARCHIVED" ? (
        <button
          type="button"
          onClick={() => setConfirmArchive(true)}
          disabled={pending !== null}
          className={`${actionClass} hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive`}
          aria-label={`Arsipkan ${job.title}`}
          title="Arsipkan"
        >
          {pending === "ARCHIVED" ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Archive className="size-3.5" />
          )}
        </button>
      ) : null}

      <ConfirmDialog
        open={confirmArchive}
        onOpenChange={setConfirmArchive}
        title="Arsipkan lowongan"
        description={`Arsipkan “${job.title}”? Lowongan tidak akan tampil di pencarian publik.`}
        confirmLabel="Arsipkan"
        destructive
        pending={pending === "ARCHIVED"}
        onConfirm={async () => {
          await setStatus("ARCHIVED");
          setConfirmArchive(false);
        }}
      />
    </div>
  );
}
