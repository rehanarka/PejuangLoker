import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe2,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import type { JobDetail } from "@pejuang-loker/shared";
import { CompanyAvatar } from "@/components/jobs/company-avatar";
import { JobCard } from "@/components/jobs/job-card";
import { JobStatusBadge } from "@/components/jobs/job-status-badge";
import { ReportJobButton } from "@/components/jobs/report-job-button";
import { SaveJobButton } from "@/components/jobs/save-job-button";
import { TrackApplicationButton } from "@/components/jobs/track-application-button";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  formatDate,
  formatRelative,
  formatSalary,
  isExpired,
} from "@/lib/format";
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LABELS,
  WORK_MODE_LABELS,
} from "@/lib/labels";
import { ApiRequestError, getSession, serverFetch } from "@/lib/server-api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const job = await serverFetch<JobDetail>(`/jobs/${slug}`);
    return {
      title: `${job.title} — ${job.company.name}`,
      description: job.description.slice(0, 160),
    };
  } catch {
    return { title: "Detail Lowongan" };
  }
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let job: JobDetail;
  try {
    job = await serverFetch<JobDetail>(`/jobs/${slug}`);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  const session = await getSession();
  const isAuthenticated = Boolean(session);
  const primarySource = job.sources[0];
  const closed = isExpired(job.deadline) || job.status === "CLOSED";

  return (
    <div className="space-y-6">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/jobs" className="transition hover:text-foreground">
          Lowongan
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/companies/${job.company.slug}`}
          className="transition hover:text-foreground"
        >
          {job.company.name}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-foreground">{job.title}</span>
      </nav>

      <header className="rounded-xl border border-border bg-card p-5 shadow-card sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <CompanyAvatar
              name={job.company.name}
              logoUrl={job.company.logoUrl}
              className="size-14 rounded-2xl text-base"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-balance text-xl font-bold tracking-tight sm:text-2xl">
                  {job.title}
                </h1>
                {job.status !== "ACTIVE" ? (
                  <JobStatusBadge status={job.status} />
                ) : null}
                {job.featured ? (
                  <Badge className="border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
                    <Sparkles className="size-3" /> Unggulan
                  </Badge>
                ) : null}
              </div>

              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                <Link
                  href={`/companies/${job.company.slug}`}
                  className="font-medium text-foreground transition hover:text-primary"
                >
                  {job.company.name}
                </Link>
                {job.category ? <span>· {job.category.name}</span> : null}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5" />
                  {job.locationCity}
                  {job.locationProvince ? `, ${job.locationProvince}` : ""}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Wallet className="size-3.5" />
                  {formatSalary(
                    job.salaryMin,
                    job.salaryMax,
                    job.salaryCurrency,
                    job.isSalaryVisible,
                  )}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5" />
                  {job.publishedAt
                    ? `Dipublikasikan ${formatRelative(job.publishedAt)}`
                    : "Tanggal publikasi belum tercatat"}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge className="border-border bg-muted text-muted-foreground">
                  {WORK_MODE_LABELS[job.workMode]}
                </Badge>
                <Badge className="border-border bg-muted text-muted-foreground">
                  {EMPLOYMENT_TYPE_LABELS[job.employmentType]}
                </Badge>
                <Badge className="border-border bg-muted text-muted-foreground">
                  {EXPERIENCE_LABELS[job.experienceLevel]}
                </Badge>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <SaveJobButton
              jobId={job.id}
              initialSaved={Boolean(job.savedByMe)}
              isAuthenticated={isAuthenticated}
            />
            <ReportJobButton
              jobId={job.id}
              isAuthenticated={isAuthenticated}
            />
            <TrackApplicationButton
              jobId={job.id}
              jobTitle={job.title}
              companyName={job.company.name}
              isAuthenticated={isAuthenticated}
              appliedByMe={job.appliedByMe}
              pathname={`/jobs/${job.slug}`}
            />
            {primarySource && !closed ? (
              <a
                href={primarySource.sourceUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                Lihat sumber <ExternalLink className="size-4" />
              </a>
            ) : null}
          </div>
        </div>
      </header>

      {closed ? (
        <Alert variant="warning" title="Lowongan ini sudah tidak aktif">
          {job.status === "CLOSED"
            ? "Sumber menyatakan lowongan sudah ditutup."
            : "Tenggat lamaran sudah lewat berdasarkan data yang tercatat."}{" "}
          Kamu masih bisa menyimpannya sebagai referensi, tetapi jangan
          mengandalkan lowongan ini sebagai peluang aktif.
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Deskripsi pekerjaan</CardTitle>
            </CardHeader>
            <CardContent>
              {job.descriptionIsSummary ? (
                <Alert
                  variant="info"
                  title="Ini ringkasan dari sumber"
                  className="mb-4"
                >
                  Buka tautan sumber asli untuk membaca deskripsi lengkap dan
                  persyaratan yang mungkin tidak tercakup di ringkasan ini.
                </Alert>
              ) : null}
              <div className="text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                {job.description}
              </div>
            </CardContent>
          </Card>

          {job.requirements.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Persyaratan & kualifikasi</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5">
                  {job.requirements.map((item) => (
                    <li
                      key={item}
                      className="flex gap-2.5 text-sm text-foreground/90"
                    >
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : null}

          {job.benefits.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Benefit</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5">
                  {job.benefits.map((item) => (
                    <li
                      key={item}
                      className="flex gap-2.5 text-sm text-foreground/90"
                    >
                      <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : null}

          {job.skills.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Skill yang disebutkan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <span
                      key={skill.id}
                      className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>

        <aside className="space-y-4">
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" /> Sumber &
                pemeriksaan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {primarySource ? (
                <>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Sumber tercatat
                    </p>
                    <a
                      href={primarySource.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                    >
                      {primarySource.sourceName}
                      <ExternalLink className="size-3.5" />
                    </a>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Ditemukan</p>
                    <p className="font-medium">
                      {formatDate(primarySource.discoveredAt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Terakhir diperiksa
                    </p>
                    <p className="font-medium">
                      {primarySource.lastCheckedAt
                        ? formatDate(primarySource.lastCheckedAt)
                        : "Belum diperiksa"}
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-muted-foreground">
                  Sumber asli belum dicatat untuk lowongan ini. Konfirmasi
                  langsung ke perusahaan sebelum melamar.
                </p>
              )}
              <p className="border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
                PejuangLoker tidak mengirim lamaran. CTA di atas membuka sumber
                resmi atau halaman lamaran yang disediakan perusahaan.
              </p>
              {closed ? (
                <p className="flex items-start gap-2 text-xs text-warning">
                  <ShieldAlert className="mt-0.5 size-3.5 shrink-0" />
                  Status lowongan perlu dikonfirmasi ulang ke sumber.
                </p>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="size-4 text-primary" /> Perusahaan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <CompanyAvatar
                  name={job.company.name}
                  logoUrl={job.company.logoUrl}
                  className="size-10"
                />
                <div className="min-w-0">
                  <Link
                    href={`/companies/${job.company.slug}`}
                    className="block truncate font-semibold hover:text-primary"
                  >
                    {job.company.name}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    {job.company.industry ?? "Industri belum dicantumkan"}
                  </p>
                </div>
              </div>
              {job.company.description ? (
                <p className="line-clamp-4 text-xs leading-relaxed text-muted-foreground">
                  {job.company.description}
                </p>
              ) : null}
              <div className="space-y-1.5 text-xs text-muted-foreground">
                {job.company.locations.map((location) => (
                  <p key={location.id} className="flex items-center gap-1.5">
                    <MapPin className="size-3.5" />
                    {location.city}
                    {location.province ? `, ${location.province}` : ""}
                  </p>
                ))}
                {job.company.website ? (
                  <a
                    href={job.company.website}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                  >
                    <Globe2 className="size-3.5" /> Website perusahaan
                  </a>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-2 pt-5 text-xs text-muted-foreground">
              <p className="flex items-center gap-2">
                <Clock className="size-3.5" /> Tenggat lamaran:{" "}
                <span className="font-medium text-foreground">
                  {job.deadline
                    ? formatDate(job.deadline)
                    : "Tidak dicantumkan"}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="size-3.5" /> Status data:{" "}
                <span className="font-medium text-foreground">
                  {job.lastCheckedAt
                    ? `Diperiksa ${formatRelative(job.lastCheckedAt)}`
                    : "Belum diperiksa"}
                </span>
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>

      {job.similarJobs.length > 0 ? (
        <section aria-labelledby="similar-jobs-heading" className="pt-2">
          <h2 id="similar-jobs-heading" className="text-lg font-semibold">
            Lowongan serupa
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {job.similarJobs.map((similar, index) => (
              <JobCard
                key={similar.id}
                job={similar}
                index={index}
                isAuthenticated={isAuthenticated}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
