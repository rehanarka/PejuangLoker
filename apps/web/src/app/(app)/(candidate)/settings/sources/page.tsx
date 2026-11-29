import type { Metadata } from "next";
import Link from "next/link";
import { UserRound } from "lucide-react";
import type { ScrapeSourceRecord } from "@pejuang-loker/shared";
import { ScrapeSourcesManager } from "@/components/admin/scrape-sources-manager";
import { PageHeader } from "@/components/ui/page-header";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Referensi Scraping",
};

export default async function UserScrapeSourcesPage() {
  const sources = await serverFetch<ScrapeSourceRecord[]>("/me/scrape-sources");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My Career"
        title="Referensi scraping"
        description="Tambahkan halaman lowongan yang ingin dipantau. Hasil yang cocok dengan preferensimu langsung aktif di katalog."
        actions={
          <Link
            href="/settings/profile"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium transition hover:bg-muted"
          >
            <UserRound className="size-4" /> Atur preferensi
          </Link>
        }
      />
      <ScrapeSourcesManager sources={sources} scope="user" />
    </div>
  );
}
