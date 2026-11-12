import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  ExternalLink,
  Globe2,
  MapPin,
  Users,
} from "lucide-react";
import type { CompanyDetail } from "@pejuang-loker/shared";
import { CompanyAvatar } from "@/components/jobs/company-avatar";
import { JobCard } from "@/components/jobs/job-card";
import { EmptyState } from "@/components/ui/empty-state";
import { getSession, serverFetch, ApiRequestError } from "@/lib/server-api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const company = await serverFetch<CompanyDetail>(`/companies/${slug}`);
    return {
      title: company.name,
      description: company.description?.slice(0, 160) ?? `Lowongan di ${company.name}.`,
    };
  } catch {
    return { title: "Perusahaan" };
  }
}

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let company: CompanyDetail;
  try {
    company = await serverFetch<CompanyDetail>(`/companies/${slug}`);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  const session = await getSession();
  const isAuthenticated = Boolean(session);

  return (
    <div className="space-y-6">
      <Link
        href="/companies"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Semua perusahaan
      </Link>

      <header className="rounded-xl border border-border bg-card p-5 shadow-card sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <CompanyAvatar
            name={company.name}
            logoUrl={company.logoUrl}
            className="size-16 rounded-2xl text-lg"
          />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold tracking-tight">{company.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {company.industry ?? "Industri belum dicantumkan"}
              {company.size ? ` · ${company.size}` : ""}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="size-3.5" /> {company.jobCount} lowongan aktif
              </span>
              {company.locations.map((location) => (
                <span key={location.id} className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5" />
                  {location.city}
                  {location.province ? `, ${location.province}` : ""}
                </span>
              ))}
              {company.size ? (
                <span className="inline-flex items-center gap-1.5">
                  <Users className="size-3.5" /> {company.size}
                </span>
              ) : null}
            </div>

            {company.website ? (
              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                <Globe2 className="size-4" /> Website perusahaan
                <ExternalLink className="size-3.5" />
              </a>
            ) : null}
          </div>
        </div>

        {company.description ? (
          <p className="mt-5 border-t border-border pt-4 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
            {company.description}
          </p>
        ) : null}
      </header>

      <section aria-labelledby="company-jobs-heading">
        <h2 id="company-jobs-heading" className="text-lg font-semibold">
          Lowongan aktif
        </h2>

        {company.jobs.length > 0 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {company.jobs.map((job, index) => (
              <JobCard
                key={job.id}
                job={job}
                index={index}
                isAuthenticated={isAuthenticated}
              />
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState
              icon={<Building2 className="size-5" />}
              title="Belum ada lowongan aktif"
              description="Perusahaan ini belum memiliki lowongan aktif di katalog PejuangLoker."
              action={
                <Link
                  href="/jobs"
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
                >
                  Cari lowongan lain
                </Link>
              }
            />
          </div>
        )}
      </section>
    </div>
  );
}
