import type { Metadata } from "next";
import Link from "next/link";
import { Bookmark, Search } from "lucide-react";
import type { SavedJobRecord } from "@pejuang-loker/shared";
import { JobCard } from "@/components/jobs/job-card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Lowongan Tersimpan",
};

export default async function SavedJobsPage() {
  const saved = await serverFetch<SavedJobRecord[]>("/me/saved-jobs");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My Career"
        title="Lowongan tersimpan"
        description="Daftar lowongan yang kamu simpan. Status simpan tetap konsisten setelah refresh."
        actions={
          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
          >
            <Search className="size-4" /> Cari lowongan
          </Link>
        }
      />

      <p className="text-sm text-muted-foreground">
        {saved.length > 0
          ? `${saved.length} lowongan tersimpan.`
          : "Belum ada lowongan tersimpan."}
      </p>

      {saved.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {saved.map((item, index) => (
            <JobCard
              key={item.id}
              job={item.job}
              index={index}
              isAuthenticated
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Bookmark className="size-5" />}
          title="Kamu belum menyimpan lowongan"
          description="Tekan tombol Simpan pada kartu lowongan untuk menyimpannya di sini. Kamu dapat menghapusnya kapan saja."
          action={
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
            >
              <Search className="size-4" /> Mulai cari lowongan
            </Link>
          }
        />
      )}

      <p className="text-xs text-muted-foreground">
        Lowongan yang sudah ditutup tetap tersimpan sebagai riwayat, tetapi ditandai
        dengan status yang jelas.
      </p>
    </div>
  );
}
