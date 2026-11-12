import type { Metadata } from "next";
import { FileUp } from "lucide-react";
import type { ImportBatchRecord } from "@pejuang-loker/shared";
import { ImportCenter } from "@/components/admin/import-center";
import { PageHeader } from "@/components/ui/page-header";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Import Data",
};

export default async function AdminImportsPage() {
  const batches = await serverFetch<ImportBatchRecord[]>("/admin/imports");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Import center"
        description="Impor lowongan dari CSV dengan validasi per baris dan preview sebelum commit. Lowongan hasil impor masuk sebagai menunggu moderasi."
        actions={
          <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
            <FileUp className="size-4" /> Maks. 2 MB / 500 baris
          </span>
        }
      />
      <ImportCenter batches={batches} />
    </div>
  );
}
