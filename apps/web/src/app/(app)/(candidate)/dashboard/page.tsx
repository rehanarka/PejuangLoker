import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BriefcaseBusiness,
  CalendarCheck,
  ClipboardList,
  Sparkles,
  Trophy,
  UserRound,
} from "lucide-react";
import type {
  ApplicationRecord,
  JobSummary,
  MeResponse,
  Paginated,
  SavedJobRecord,
} from "@pejuang-loker/shared";
import { ApplicationStatusBadge } from "@/components/applications/application-status-badge";
import { JobCard } from "@/components/jobs/job-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { formatDate, formatRelative } from "@/lib/format";
import { getSession, serverFetch } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const [session, saved, applications, latestJobs] = await Promise.all([
    getSession(),
    serverFetch<SavedJobRecord[]>("/me/saved-jobs"),
    serverFetch<ApplicationRecord[]>("/me/applications"),
    serverFetch<Paginated<JobSummary>>("/jobs?perPage=3&sort=newest"),
  ]);

  if (!session) return null;
  const me: MeResponse = session;

  const activeApplications = applications.filter(
    (application) =>
      application.status !== "REJECTED" && application.status !== "WITHDRAWN",
  );
  const interviews = applications.filter(
    (application) => application.status === "INTERVIEW",
  );
  const offers = applications.filter((application) => application.status === "OFFER");
  const profile = me.profile;
  const profileCompletion = [
    profile?.headline,
    profile?.location,
    profile?.bio,
    profile?.skills.length ? "skills" : "",
    profile?.preferredLocations.length ? "locations" : "",
  ].filter(Boolean).length;
  const firstName = me.user.name.split(" ")[0];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Dashboard"
        title={`Halo, ${firstName}`}
        description="Ringkasan lowongan tersimpan dan progres lamaranmu. Semua data di sini privat untuk akunmu."
        actions={
          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
          >
            <BriefcaseBusiness className="size-4" /> Cari lowongan
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Lowongan tersimpan"
          value={saved.length}
          icon={<Bookmark className="size-4" />}
          hint="Bisa dihapus kapan saja"
          href="/saved"
        />
        <StatCard
          label="Lamaran aktif"
          value={activeApplications.length}
          icon={<ClipboardList className="size-4" />}
          hint="Tidak termasuk ditolak/dibatalkan"
          href="/applications"
        />
        <StatCard
          label="Tahap interview"
          value={interviews.length}
          icon={<CalendarCheck className="size-4" />}
          hint="Perbarui status setelah ada kabar"
          href="/applications"
        />
        <StatCard
          label="Offer"
          value={offers.length}
          icon={<Trophy className="size-4" />}
          hint="Tetap catat detail penawaran"
          href="/applications"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Lamaran terbaru</CardTitle>
            <Link
              href="/applications"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Lihat semua <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {applications.length > 0 ? (
              <ul className="divide-y divide-border">
                {applications.slice(0, 4).map((application) => (
                  <li key={application.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/jobs/${application.job.slug}`}
                        className="block truncate text-sm font-semibold hover:text-primary"
                      >
                        {application.job.title}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        {application.job.company.name} · diperbarui{" "}
                        {formatRelative(application.updatedAt)}
                      </p>
                    </div>
                    <ApplicationStatusBadge status={application.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={<ClipboardList className="size-5" />}
                title="Belum ada lamaran yang dicatat"
                description="Buka detail lowongan lalu pilih “Catat lamaran” untuk mulai memantau progres."
                action={
                  <Link
                    href="/jobs"
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
                  >
                    Cari lowongan
                  </Link>
                }
                className="border-0 bg-transparent py-8"
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserRound className="size-4 text-primary" /> Kelengkapan profil
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Progres profil</span>
                <span className="font-semibold">{profileCompletion}/5</span>
              </div>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={5}
                aria-valuenow={profileCompletion}
                className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${(profileCompletion / 5) * 100}%` }}
                />
              </div>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Lengkapi headline, lokasi, pengalaman singkat, skill, dan preferensi
              lokasi agar rekomendasi lebih relevan.
            </p>
            <Link
              href="/settings/profile"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Perbarui profil <ArrowRight className="size-3.5" />
            </Link>
            {me.user.role === "ADMIN" ? (
              <Link
                href="/admin"
                className="flex items-center gap-1.5 border-t border-border pt-3 text-sm font-medium text-primary hover:underline"
              >
                <Sparkles className="size-3.5" /> Buka panel admin
              </Link>
            ) : null}
          </CardContent>
        </Card>
      </div>

      {saved.length > 0 ? (
        <section aria-labelledby="saved-preview-heading">
          <div className="flex items-center justify-between">
            <h2 id="saved-preview-heading" className="text-lg font-semibold">
              Tersimpan
            </h2>
            <Link
              href="/saved"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Lihat semua <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {saved.slice(0, 3).map((item, index) => (
              <JobCard
                key={item.id}
                job={item.job}
                index={index}
                isAuthenticated
              />
            ))}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="latest-jobs-heading">
        <div className="flex items-center justify-between">
          <h2 id="latest-jobs-heading" className="text-lg font-semibold">
            Lowongan terbaru
          </h2>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Semua lowongan <ArrowRight className="size-3.5" />
          </Link>
        </div>
        {latestJobs.data.length > 0 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {latestJobs.data.map((job, index) => (
              <JobCard key={job.id} job={job} index={index} isAuthenticated />
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState
              icon={<BriefcaseBusiness className="size-5" />}
              title="Katalog masih kosong"
              description="Belum ada lowongan aktif. Kamu bisa menambahkan lowongan lewat panel admin atau impor CSV."
              action={
                me.user.role === "ADMIN" ? (
                  <Link
                    href="/admin/jobs"
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
                  >
                    Kelola lowongan
                  </Link>
                ) : null
              }
            />
          </div>
        )}
      </section>

      <p className="text-xs text-muted-foreground">
        Terakhir dibuka {formatDate(new Date())}. Tracker dan lowongan tersimpan hanya
        dapat diakses oleh akunmu.
      </p>
    </div>
  );
}
