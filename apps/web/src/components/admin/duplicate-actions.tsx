"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Combine, Loader2, XOctagon } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, errorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function DuplicateActions({
  candidateId,
  primaryJobId,
  secondaryJobId,
  primaryTitle,
  secondaryTitle,
}: {
  candidateId: string;
  primaryJobId: string;
  secondaryJobId: string;
  primaryTitle: string;
  secondaryTitle: string;
}) {
  const [pending, setPending] = useState<string | null>(null);
  const [confirmKeep, setConfirmKeep] = useState<
    { keepJobId: string | null } | null
  >(null);
  const router = useRouter();

  async function resolve(keepJobId: string | null) {
    const isMerge = keepJobId !== null;
    setPending(keepJobId ?? "IGNORE");
    try {
      await apiFetch(`/admin/duplicates/${candidateId}/resolve`, {
        method: "POST",
        body: JSON.stringify(
          isMerge
            ? { action: "MERGE", keepJobId }
            : { action: "IGNORE" },
        ),
      });
      toast.success(isMerge ? "Lowongan digabungkan." : "Kandidat duplikat diabaikan.");
      setConfirmKeep(null);
      router.refresh();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        size="sm"
        disabled={pending !== null}
        onClick={() => setConfirmKeep({ keepJobId: primaryJobId })}
        title={`Pertahankan ${primaryTitle}`}
      >
        {pending === primaryJobId ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Combine className="size-3.5" />
        )}
        Pertahankan A
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={pending !== null}
        onClick={() => setConfirmKeep({ keepJobId: secondaryJobId })}
        title={`Pertahankan ${secondaryTitle}`}
      >
        {pending === secondaryJobId ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Combine className="size-3.5" />
        )}
        Pertahankan B
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        disabled={pending !== null}
        onClick={() => setConfirmKeep({ keepJobId: null })}
        className="text-muted-foreground"
      >
        {pending === "IGNORE" ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <XOctagon className="size-3.5" />
        )}
        Abaikan
      </Button>

      <ConfirmDialog
        open={confirmKeep !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmKeep(null);
        }}
        title={confirmKeep?.keepJobId ? "Gabungkan lowongan" : "Abaikan duplikat"}
        description={
          confirmKeep?.keepJobId
            ? "Lowongan yang tidak dipertahankan akan diarsipkan, dan sumbernya dipindahkan."
            : "Kandidat duplikat akan diabaikan tanpa mengubah lowongan."
        }
        confirmLabel={confirmKeep?.keepJobId ? "Gabungkan" : "Abaikan"}
        pending={pending !== null}
        onConfirm={() =>
          confirmKeep ? resolve(confirmKeep.keepJobId) : Promise.resolve()
        }
      />
    </div>
  );
}
