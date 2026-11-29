import type { Metadata } from "next";
import type { JobReportRecord, Paginated } from "@pejuang-loker/shared";
import { JobReportsManager } from "@/components/admin/job-reports-manager";
import { PageHeader } from "@/components/ui/page-header";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Laporan Loker",
};

export default async function AdminReportsPage() {
  const reports = await serverFetch<Paginated<JobReportRecord>>(
    "/admin/job-reports?perPage=50",
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Laporan loker"
        description="Tinjau laporan pengguna tentang lowongan yang tidak akurat, sudah tutup, atau mencurigakan."
      />
      <JobReportsManager reports={reports.data} />
    </div>
  );
}
