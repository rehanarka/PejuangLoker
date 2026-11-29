import type { Metadata } from "next";
import { Globe2 } from "lucide-react";
import type { ScrapeSourceRecord } from "@pejuang-loker/shared";
import { ScrapeSourcesManager } from "@/components/admin/scrape-sources-manager";
import { PageHeader } from "@/components/ui/page-header";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Sumber Scraping",
};

export default async function AdminScrapeSourcesPage() {
  const sources = await serverFetch<ScrapeSourceRecord[]>(
    "/admin/scrape-sources",
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Sumber scraping"
        description="Kelola URL lowongan yang dipantau berkala. Hasil scraping langsung aktif dan tetap menyimpan sumber asli."
        actions={
          <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
            <Globe2 className="size-4" /> Worker + BullMQ
          </span>
        }
      />
      <ScrapeSourcesManager sources={sources} />
    </div>
  );
}
