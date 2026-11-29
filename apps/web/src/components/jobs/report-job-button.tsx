"use client";

import { useState } from "react";
import Link from "next/link";
import { Flag, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { JOB_REPORT_REASONS } from "@pejuang-loker/shared";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, errorMessage } from "@/lib/api";

export function ReportJobButton({
  jobId,
  isAuthenticated,
}: {
  jobId: string;
  isAuthenticated: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>(JOB_REPORT_REASONS[0]);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isAuthenticated) {
    return (
      <Link
        href="/login"
        className="inline-flex h-9 items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold transition hover:-translate-y-px hover:bg-muted"
      >
        <Flag className="size-4" /> Laporkan
      </Link>
    );
  }

  async function submit() {
    setPending(true);
    setError(null);
    try {
      await apiFetch(`/jobs/${jobId}/reports`, {
        method: "POST",
        body: JSON.stringify({
          reason,
          note: note.trim() || undefined,
        }),
      });
      toast.success("Laporan dikirim. Terima kasih.");
      setOpen(false);
      setNote("");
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
        size="sm"
        onClick={() => setOpen(true)}
      >
        <Flag className="size-4" /> Laporkan
      </Button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Laporkan lowongan"
        description="Bantu kami menjaga kualitas informasi. Laporan akan ditinjau admin."
      >
        <div className="space-y-4">
          {error ? <Alert variant="error">{error}</Alert> : null}

          <div className="space-y-1.5">
            <Label htmlFor="report-reason">Alasan</Label>
            <Select
              id="report-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            >
              {JOB_REPORT_REASONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="report-note">Catatan (opsional)</Label>
            <Textarea
              id="report-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Jelaskan singkat masalahnya."
              maxLength={1000}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="button" onClick={submit} disabled={pending}>
              {pending ? <Loader2 className="size-4 animate-spin" /> : null}
              Kirim laporan
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
