"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, errorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

export function SaveJobButton({
  jobId,
  initialSaved,
  isAuthenticated,
  className,
  compact = false,
}: {
  jobId: string;
  initialSaved: boolean;
  isAuthenticated: boolean;
  className?: string;
  compact?: boolean;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [pending, setPending] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  async function toggle() {
    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    const next = !saved;
    setSaved(next);
    setPending(true);

    try {
      if (next) {
        await apiFetch("/me/saved-jobs", {
          method: "POST",
          body: JSON.stringify({ jobId }),
        });
        toast.success("Lowongan disimpan.");
      } else {
        await apiFetch(`/me/saved-jobs/${jobId}`, { method: "DELETE" });
        toast.success("Lowongan dihapus dari tersimpan.");
      }
      router.refresh();
    } catch (error) {
      setSaved(!next);
      toast.error(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={saved}
      aria-label={saved ? "Hapus dari lowongan tersimpan" : "Simpan lowongan"}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition",
        saved
          ? "border-primary/30 bg-secondary text-primary"
          : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
        pending && "opacity-70",
        className,
      )}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : saved ? (
        <BookmarkCheck className="size-4" aria-hidden="true" />
      ) : (
        <Bookmark className="size-4" aria-hidden="true" />
      )}
      {compact ? <span className="sr-only">Simpan</span> : <span>{saved ? "Tersimpan" : "Simpan"}</span>}
    </button>
  );
}
