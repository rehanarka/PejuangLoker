"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  Building2,
  CalendarClock,
  ChevronRight,
  History,
  Loader2,
  NotebookPen,
} from "lucide-react";
import { toast } from "sonner";
import {
  APPLICATION_STATUSES,
  type ApplicationRecord,
  type ApplicationStatus,
} from "@pejuang-loker/shared";
import { ApplicationStatusBadge } from "@/components/applications/application-status-badge";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, errorMessage } from "@/lib/api";
import { formatDate, formatRelative } from "@/lib/format";
import { APPLICATION_STATUS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

export function ApplicationCard({
  application,
  index = 0,
}: {
  application: ApplicationRecord;
  index?: number;
}) {
  const [status, setStatus] = useState<ApplicationStatus>(application.status);
  const [pending, setPending] = useState(false);
  const [open, setOpen] = useState(false);
  const [eventStatus, setEventStatus] = useState<ApplicationStatus>(application.status);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [savingEvent, setSavingEvent] = useState(false);
  const router = useRouter();

  async function changeStatus(next: ApplicationStatus) {
    if (next === status) return;
    const previous = status;
    setStatus(next);
    setPending(true);
    try {
      await apiFetch(`/me/applications/${application.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      toast.success(`Status diubah ke ${APPLICATION_STATUS_LABELS[next]}.`);
      router.refresh();
    } catch (caught) {
      setStatus(previous);
      toast.error(errorMessage(caught));
    } finally {
      setPending(false);
    }
  }

  async function submitEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingEvent(true);
    setError(null);

    try {
      await apiFetch(`/me/applications/${application.id}/events`, {
        method: "POST",
        body: JSON.stringify({
          status: eventStatus,
          note: note.trim() || undefined,
        }),
      });
      setStatus(eventStatus);
      toast.success("Perkembangan lamaran dicatat.");
      setOpen(false);
      setNote("");
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSavingEvent(false);
    }
  }

  return (
    <article className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            className={cn(
              "mt-1 size-2.5 shrink-0 rounded-full",
              index % 3 === 0
                ? "bg-brand-500"
                : index % 3 === 1
                  ? "bg-pastel-mint ring-1 ring-emerald-300"
                  : "bg-pastel-lilac ring-1 ring-violet-300",
            )}
          />
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold">
              <Link href={`/jobs/${application.job.slug}`} className="hover:text-primary">
                {application.job.title}
              </Link>
            </h3>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
              <Building2 className="size-3.5" />
              {application.job.company.name}
            </p>
          </div>
        </div>
        <ApplicationStatusBadge status={status} className="shrink-0" />
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <CalendarClock className="size-3.5" />
          Dilamar {application.appliedAt ? formatDate(application.appliedAt) : "belum dicatat"}
        </span>
        <span>Diperbarui {formatRelative(application.updatedAt)}</span>
      </div>

      {application.notes ? (
        <p className="mt-3 line-clamp-2 rounded-lg bg-muted/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
          {application.notes}
        </p>
      ) : null}

      {application.events.length > 0 ? (
        <div className="mt-3 space-y-1.5 border-t border-border pt-3">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <History className="size-3.5" /> Riwayat terakhir
          </p>
          {application.events.slice(0, 3).map((event) => (
            <p key={event.id} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
              <ChevronRight className="mt-0.5 size-3 shrink-0" />
              <span>
                <span className="font-medium text-foreground">
                  {APPLICATION_STATUS_LABELS[event.status]}
                </span>{" "}
                · {formatRelative(event.createdAt)}
                {event.note ? ` — ${event.note}` : ""}
              </span>
            </p>
          ))}
        </div>
      ) : null}

      <div className="mt-auto flex flex-wrap items-end gap-2 pt-4">
        <div className="min-w-36 flex-1 space-y-1">
          <Label htmlFor={`status-${application.id}`} className="text-[11px] text-muted-foreground">
            Perbarui status
          </Label>
          <Select
            id={`status-${application.id}`}
            value={status}
            disabled={pending}
            onChange={(event) => changeStatus(event.target.value as ApplicationStatus)}
            className="h-9 text-xs"
          >
            {APPLICATION_STATUSES.map((value) => (
              <option key={value} value={value}>
                {APPLICATION_STATUS_LABELS[value]}
              </option>
            ))}
          </Select>
        </div>
        <Button
          type="button"
          variant="outline"
          className="h-9 px-3 text-xs"
          onClick={() => {
            setEventStatus(status);
            setOpen(true);
          }}
        >
          <NotebookPen className="size-3.5" /> Catat perkembangan
        </Button>
      </div>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Catat perkembangan"
        description={`${application.job.title} — ${application.job.company.name}`}
      >
        <form onSubmit={submitEvent} className="space-y-4">
          {error ? <Alert variant="error">{error}</Alert> : null}

          <div className="space-y-1.5">
            <Label htmlFor={`event-status-${application.id}`}>Status baru</Label>
            <Select
              id={`event-status-${application.id}`}
              value={eventStatus}
              onChange={(event) => setEventStatus(event.target.value as ApplicationStatus)}
            >
              {APPLICATION_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {APPLICATION_STATUS_LABELS[value]}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`event-note-${application.id}`}>Catatan (opsional)</Label>
            <Textarea
              id={`event-note-${application.id}`}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Mis. interview HRD dijadwalkan Senin, 10.00."
              maxLength={2000}
            />
          </div>

          <p className="text-xs text-muted-foreground">
            Catatan ini privat dan hanya terlihat olehmu.
          </p>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={savingEvent}>
              {savingEvent ? <Loader2 className="size-4 animate-spin" /> : null}
              Simpan
            </Button>
          </div>
        </form>
      </Dialog>
    </article>
  );
}
