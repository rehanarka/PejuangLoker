import Link from "next/link";
import { Compass, Search } from "lucide-react";
import { Logo } from "@/components/layout/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-4 text-center">
      <Logo className="mb-8" />
      <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
        <Compass className="size-7" />
      </div>
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-1 text-2xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Lowongan atau halaman yang kamu cari mungkin sudah ditutup, dipindahkan,
        atau tautannya salah.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link
          href="/jobs"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
        >
          <Search className="size-4" /> Cari lowongan
        </Link>
        <Link
          href="/companies"
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium transition hover:bg-muted"
        >
          Lihat perusahaan
        </Link>
      </div>
    </div>
  );
}
