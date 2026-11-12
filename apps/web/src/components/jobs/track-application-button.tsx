"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CheckCircle2, ClipboardPlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
} from "@pejuang-loker/shared";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, errorMessage } from "@/lib/api";
import { APPLICATION_STATUS_LABELS } from "@/lib/labels";

export function TrackApplicationButton({
  jobId,
  jobTitle,
  companyName,
  isAuthenticated,
  appliedByMe,
  pathname,
}: {
  jobId: string;
  jobTitle: string;
  companyName: string;
  isAuthenticated: boolean;
  appliedByMe: boolean;
  pathname: string;
}) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<ApplicationStatus>("APPLIED");
  const [appliedAt, setAppliedAt] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  if (appliedByMe) {
    return (
      <Link
        href="/applications"
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-sm font-medium text-success transition hover:bg-success/15"
      >
        <CheckCircle2 className="size-4" /> Sudah dicatat
      </Link>
    );
  }

  if (!isAuthenticated) {
    return (
      <Link
        href={`/login?next=${encodeURIComponent(pathname)}`}
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium transition hover:bg-muted"
      >
        <ClipboardPlus className="size-4" /> Catat lamaran
      </Link>
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      await apiFetch("/me/applications", {
        method: "POST",
        body: JSON.stringify({
          jobId,
          status,
          appliedAt: appliedAt ? new Date(appliedAt).toISOString() : undefined,
          notes: notes.trim() || undefined,
        }),
      });
      toast.success("Lamaran berhasil dicatat.");
      setOpen(false);
      setNotes("");
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="h-10 px-3"
        onClick={() => setOpen(true)}
      >
        <ClipboardPlus className="size-4" /> Catat lamaran
      </Button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Catat lamaran"
        description={`${jobTitle} — ${companyName}`}
      >
        <form onSubmit={submit} className="space-y-4">
          {error ? <Alert variant="error">{error}</Alert> : null}

          <div className="space-y-1.5">
            <Label htmlFor="application-status">Status awal</Label>
            <Select
              id="application-status"
              value={status}
              onChange={(event) => setStatus(event.target.value as ApplicationStatus)}
            >
              {APPLICATION_STATUSES.filter(
                (value) => value !== "WITHDRAWN",
              ).map((value) => (
                <option key={value} value={value}>
                  {APPLICATION_STATUS_LABELS[value]}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="application-date">Tanggal lamaran</Label>
            <Input
              id="application-date"
              type="date"
              value={appliedAt}
              onChange={(event) => setAppliedAt(event.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="application-notes">Catatan pribadi (opsional)</Label>
            <Textarea
              id="application-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Mis. melamar lewat email, menunggu balasan."
              maxLength={5000}
            />
          </div>

          <p className="text-xs text-muted-foreground">
            Catatan ini hanya terlihat olehmu. PejuangLoker tidak mengirim lamaran
            ke perusahaan.
          </p>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? <Loader2 className="size-4 animate-spin" /> : null}
              Simpan lamaran
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
