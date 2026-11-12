"use client";

import { AlertCircle, RotateCcw } from "lucide-react";

export default function AuthError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="text-center">
      <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertCircle className="size-6" />
      </div>
      <h1 className="text-xl font-bold">Halaman gagal dimuat</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Coba muat ulang. Jika masalah berlanjut, periksa koneksi ke server.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
      >
        <RotateCcw className="size-4" /> Coba lagi
      </button>
    </div>
  );
}
