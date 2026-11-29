import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, MapPin, Search } from "lucide-react";
import type { CompanyDirectoryItem, Paginated } from "@pejuang-loker/shared";
import { CompanyAvatar } from "@/components/jobs/company-avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { buildQuery, serverFetch } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Perusahaan",
  description: "Direktori perusahaan yang memiliki lowongan aktif di PejuangLoker.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(params: SearchParams, key: string): string {
  const value = params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = first(params, "q");
  const page = Math.max(1, Number(first(params, "page")) || 1);

  const companies = await serverFetch<Paginated<CompanyDirectoryItem>>(
    `/companies${buildQuery({ q, page, perPage: 12 })}`,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Direktori"
        title="Perusahaan"
        description="Telusuri perusahaan yang sedang membuka lowongan. Setiap profil menampilkan lokasi dan jumlah lowongan aktif."
      />

      <form action="/companies" method="get" role="search" className="flex max-w-xl gap-2">
        <label htmlFor="company-search" className="sr-only">
          Cari perusahaan
        </label>
        <Input
          id="company-search"
          name="q"
          defaultValue={q}
          placeholder="Cari nama perusahaan atau industri"
          className="h-10"
        />
        <button
          type="submit"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-px hover:bg-primary/90"
        >
          <Search className="size-4" /> Cari
        </button>
      </form>

      <p className="text-sm text-muted-foreground">
        {companies.meta.total} perusahaan ditemukan.
      </p>

      {companies.data.length > 0 ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {companies.data.map((company) => (
              <article
                key={company.id}
                className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-card transition duration-200 hover:-translate-y-1 hover:border-brand-500/25 hover:shadow-popover"
              >
                <div className="flex items-start gap-3">
                  <CompanyAvatar
                    name={company.name}
                    logoUrl={company.logoUrl}
                    className="size-12 rounded-2xl"
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-[15px] font-semibold">
                      <Link href={`/companies/${company.slug}`} className="hover:text-primary">
                        {company.name}
                      </Link>
                    </h2>
                    <p className="truncate text-xs text-muted-foreground">
                      {company.industry ?? "Industri belum dicantumkan"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3.5" />
                    {company.locationCity ?? "Lokasi belum dicantumkan"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="size-3.5" />
                    {company.jobCount} lowongan aktif
                  </span>
                </div>

                <Link
                  href={`/companies/${company.slug}`}
                  className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary transition hover:gap-2"
                >
                  Lihat profil <ArrowRight className="size-4" />
                </Link>
              </article>
            ))}
          </div>

          <Pagination
            page={companies.meta.page}
            totalPages={companies.meta.totalPages}
            basePath="/companies"
            searchParams={{ q }}
          />
        </>
      ) : (
        <EmptyState
          icon={<Building2 className="size-5" />}
          title={q ? "Perusahaan tidak ditemukan" : "Belum ada perusahaan"}
          description={
            q
              ? "Coba kata kunci lain atau hapus filter pencarian."
              : "Perusahaan akan muncul setelah memiliki lowongan aktif di katalog."
          }
          action={
            q ? (
              <Link
                href="/companies"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:-translate-y-px hover:bg-primary/90"
              >
                Hapus pencarian
              </Link>
            ) : null
          }
        />
      )}
    </div>
  );
}
