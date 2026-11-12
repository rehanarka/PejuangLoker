import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { getSession } from "@/lib/server-api";
import { Logo } from "@/components/layout/logo";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (session) redirect("/jobs");

  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand-950 p-10 text-white lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-brand-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-16 size-80 rounded-full bg-brand-300/10 blur-3xl"
        />
        <div className="relative">
          <Logo inverted />
        </div>
        <div className="relative max-w-md">
          <h2 className="text-3xl font-bold tracking-tight text-balance">
            Kerja lokal, informasi yang bisa kamu telusuri.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            PejuangLoker menampilkan sumber asli, tanggal publikasi, dan waktu
            pemeriksaan setiap lowongan. Tidak ada gaji atau benefit yang dikarang.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-white/80">
            <li className="flex gap-2.5">
              <LockKeyhole className="mt-0.5 size-4 shrink-0 text-brand-300" />
              Tracker lamaran bersifat privat per pengguna.
            </li>
            <li className="flex gap-2.5">
              <LockKeyhole className="mt-0.5 size-4 shrink-0 text-brand-300" />
              Lowongan tersimpan tetap ada setelah refresh.
            </li>
            <li className="flex gap-2.5">
              <LockKeyhole className="mt-0.5 size-4 shrink-0 text-brand-300" />
              Fokus Jember Raya: Jember, Banyuwangi, Bondowoso.
            </li>
          </ul>
        </div>
        <p className="relative text-xs text-white/40">
          © {new Date().getFullYear()} PejuangLoker
        </p>
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
