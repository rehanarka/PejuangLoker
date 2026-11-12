import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import type {
  AdminCompanyOption,
  CategoryOption,
  JobDetail,
} from "@pejuang-loker/shared";
import { AdminJobActions } from "@/components/admin/admin-job-actions";
import { JobForm } from "@/components/admin/job-form";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { ApiRequestError, serverFetch } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Edit Lowongan",
};

export default async function AdminJobEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let job: JobDetail;
  try {
    job = await serverFetch<JobDetail>(`/admin/jobs/${id}`);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  const [companies, categories] = await Promise.all([
    serverFetch<AdminCompanyOption[]>("/admin/companies"),
    serverFetch<CategoryOption[]>("/categories"),
  ]);

  return (
    <div className="space-y-6">
      <Link
        href="/admin/jobs"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Kembali ke kelola lowongan
      </Link>

      <PageHeader
        eyebrow="Admin"
        title="Edit lowongan"
        description={`${job.title} — ${job.company.name}`}
        actions={
          <>
            <Link
              href={`/jobs/${job.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium transition hover:bg-muted"
            >
              <ExternalLink className="size-4" /> Lihat publik
            </Link>
            <AdminJobActions job={job} />
          </>
        }
      />

      <Card className="p-5 sm:p-6">
        <JobForm
          companies={companies}
          categories={categories}
          initial={job}
          jobId={job.id}
        />
      </Card>
    </div>
  );
}
