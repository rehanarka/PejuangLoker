<<<<<<< Updated upstream
import Image from "next/image";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <Image
          className="dark:invert h-5 w-[100px]"
          src="/next.svg"
          alt="Next.js logo"
          width={100}
          height={20}
          priority
        />
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            To get started, edit the{" "}
            <code className="rounded bg-black/[.06] px-1.5 py-0.5 font-mono text-[0.9em] dark:bg-white/[.08]">
              page.tsx
            </code>{" "}
            file.
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Looking for a starting point or more instructions? Head over to{" "}
            <a
              href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Templates
            </a>{" "}
            or the{" "}
            <a
              href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Learning
            </a>{" "}
            center.
          </p>
        </div>
        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          <a
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc] md:w-[158px]"
            href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              className="dark:invert h-[14px] w-4"
              src="/vercel.svg"
              alt="Vercel logomark"
              width={16}
              height={14}
            />
            Deploy Now
          </a>
          <a
            className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-5 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a] md:w-[158px]"
            href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            Documentation
          </a>
        </div>
      </main>
=======
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock3,
  ExternalLink,
  Search,
  ShieldCheck,
} from "lucide-react";
import { LandingNav } from "@/components/landing/landing-nav";
import {
  FloatingBlob,
  FloatingChip,
  IdleFloat,
  Reveal,
  Sparkle,
} from "@/components/landing/motion";
import { Logo } from "@/components/layout/logo";
import { getSession } from "@/lib/server-api";

export const metadata: Metadata = {
  title: { absolute: "PejuangLoker — Lowongan kerja dengan sumber yang jelas" },
  description:
    "Cari lowongan kerja dari seluruh Indonesia. Setiap lowongan menampilkan sumber asli, tanggal publikasi, dan waktu pemeriksaan.",
};

const SOURCE_REFERENCES = [
  { name: "LinkedIn", href: "https://www.linkedin.com/jobs/" },
  { name: "Glints", href: "https://glints.com/id" },
  { name: "Loker.id", href: "https://loker.id" },
  { name: "JobStreet", href: "https://www.jobstreet.co.id" },
];

const CATEGORIES = [
  { name: "Administrasi", slug: "administrasi-operasional" },
  { name: "Teknologi Informasi", slug: "teknologi-informasi" },
  { name: "Pendidikan", slug: "pendidikan" },
  { name: "Kesehatan", slug: "kesehatan" },
  { name: "Penjualan", slug: "penjualan-pemasaran" },
  { name: "Logistik", slug: "logistik-transportasi" },
  { name: "Kuliner & Perhotelan", slug: "kuliner-perhotelan" },
  { name: "Kreatif & Media", slug: "kreatif-media" },
];

const VALUES = [
  {
    icon: ShieldCheck,
    accent: "bg-pastel-mint text-emerald-700",
    title: "Sumber selalu tercatat",
    description:
      "Setiap lowongan menyimpan URL sumber asli. Kamu bisa membuka dan memeriksa sendiri sebelum melamar.",
  },
  {
    icon: Clock3,
    accent: "bg-pastel-peach text-orange-700",
    title: "Status tidak dikarang",
    description:
      "Waktu pemeriksaan terakhir ditampilkan. Lowongan yang kedaluwarsa atau ditutup diberi status yang jelas.",
  },
  {
    icon: ClipboardList,
    accent: "bg-pastel-lilac text-violet-700",
    title: "Karier tetap teratur",
    description:
      "Simpan lowongan dan catat progres lamaran. Tracker bersifat privat dan hanya bisa diakses akunmu.",
  },
];

const STEPS = [
  {
    number: "01",
    icon: Search,
    title: "Cari dan filter",
    description:
      "Pilih kata kunci, kota, tipe kerja, pengalaman, dan gaji minimum. Filter tersimpan di URL sehingga mudah dibagikan.",
  },
  {
    number: "02",
    icon: ExternalLink,
    title: "Buka sumber asli",
    description:
      "Baca detail lowongan, lalu lanjut ke sumber resmi perusahaan. PejuangLoker tidak mengirim lamaran otomatis.",
  },
  {
    number: "03",
    icon: Bookmark,
    title: "Simpan dan pantau",
    description:
      "Catat lamaran, perbarui status, dan lihat riwayat perkembangan. Semua catatan pribadi tetap privat.",
  },
];

export default async function LandingPage() {
  const session = await getSession();

  return (
    <div className="min-h-svh bg-[#f7f8fa] text-brand-950">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-brand-950 focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Lewati ke konten
      </a>

      <LandingNav user={session?.user ?? null} />

      <main id="konten">
        <section
          aria-labelledby="hero-heading"
          className="relative flex min-h-svh w-full flex-col overflow-hidden bg-gradient-to-b from-[#d9eef8] via-[#eef8fc] to-[#f7f8fa]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(circle_at_1px_1px,rgba(49,93,114,0.18)_1px,transparent_0)] [background-size:20px_20px] [mask-image:linear-gradient(to_bottom,black,transparent_65%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 left-1/2 size-[520px] -translate-x-1/2 rounded-full border border-white/70"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 size-[360px] -translate-x-1/2 rounded-full border border-white/60"
          />
          <FloatingBlob
            className="pointer-events-none absolute -right-28 bottom-10 size-64 rounded-full bg-brand-500/10 blur-2xl"
            duration={12}
            distance={20}
          />
          <FloatingBlob
            className="pointer-events-none absolute -left-24 top-16 size-56 rounded-full bg-brand-300/20 blur-3xl"
            duration={14}
            delay={1.2}
            distance={14}
          />

          <Sparkle
            className="pointer-events-none absolute top-[30%] left-[12%] hidden size-4 text-brand-500/60 sm:block"
            delay={0.2}
          />
          <Sparkle
            className="pointer-events-none absolute top-[24%] right-[14%] hidden size-3 text-[#f97316]/70 sm:block"
            delay={1.1}
          />
          <Sparkle
            className="pointer-events-none absolute right-[20%] bottom-[32%] hidden size-3.5 text-brand-700/40 lg:block"
            delay={0.7}
          />

          <div className="relative mx-auto flex w-full max-w-[1200px] flex-1 flex-col px-4 sm:px-6">
            <div className="flex flex-1 flex-col items-center justify-center py-14 text-center sm:py-16">
              <Reveal mount className="w-full" delay={0.05}>
                <h1
                  id="hero-heading"
                  className="mx-auto max-w-4xl text-[2.35rem] leading-[1.06] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl lg:text-[4.1rem]"
                >
                  Temukan{" "}
                  <FloatingChip className="mx-1 inline-flex size-11 items-center justify-center rounded-[14px] bg-brand-500 align-middle text-white shadow-lg shadow-brand-700/20 sm:size-14 sm:rounded-2xl lg:size-16">
                    <BriefcaseBusiness
                      className="size-5 sm:size-7 lg:size-8"
                      aria-hidden="true"
                    />
                  </FloatingChip>{" "}
                  <span className="text-brand-700">Lowongan</span>
                  <FloatingChip className="ml-2 inline-flex items-center rounded-full bg-[#f97316] px-3 py-1 align-middle text-[10px] font-bold tracking-wide text-white uppercase shadow-sm sm:text-xs">
                    Indonesia
                  </FloatingChip>{" "}
                  untuk Masa Depanmu
                </h1>
              </Reveal>

              <Reveal mount className="w-full" delay={0.16}>
                <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-brand-950/60 sm:text-base">
                  Cari kerja dari seluruh Indonesia. Setiap lowongan menampilkan
                  sumber asli, tanggal publikasi, dan waktu pemeriksaan
                  terakhir.
                </p>
              </Reveal>

              <Reveal mount className="w-full" delay={0.27}>
                <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
                  <Link
                    href="/jobs"
                    className="group inline-flex h-14 items-center gap-2.5 rounded-full bg-brand-950 pr-6 pl-2 text-sm font-semibold text-white shadow-lg shadow-brand-950/15 transition hover:-translate-y-0.5 hover:bg-brand-900"
                  >
                    <span className="flex size-10 items-center justify-center rounded-full bg-white/10">
                      <Search
                        className="size-4 transition-transform duration-300 group-hover:scale-110"
                        aria-hidden="true"
                      />
                    </span>
                    Cari Lowongan
                  </Link>
                  <Link
                    href="/companies"
                    className="inline-flex h-14 items-center gap-2 rounded-full border border-white bg-white px-7 text-sm font-semibold text-brand-950 shadow-sm transition hover:-translate-y-0.5 hover:bg-white/80"
                  >
                    Lihat Perusahaan
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </Reveal>
            </div>

            <Reveal mount className="w-full" delay={0.38}>
              <div className="pb-8 text-center sm:pb-10">
                <p className="text-[10px] font-semibold tracking-[0.2em] text-brand-950/35 uppercase">
                  Referensi sumber
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 sm:gap-x-10">
                  {SOURCE_REFERENCES.map((source, index) => (
                    <IdleFloat
                      key={source.name}
                      className="inline-flex"
                      distance={2}
                      duration={4 + index * 0.35}
                      delay={index * 0.25}
                    >
                      <a
                        href={source.href}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="inline-flex items-center gap-1.5 text-lg font-extrabold tracking-tight text-brand-950/20 transition hover:text-brand-700 sm:text-xl"
                      >
                        {source.name}
                        <ExternalLink
                          className="size-3.5 opacity-50"
                          aria-hidden="true"
                        />
                      </a>
                    </IdleFloat>
                  ))}
                </div>
                <p className="mt-3 text-[11px] text-brand-950/35">
                  Sumber asli setiap lowongan selalu ditautkan di halaman
                  detail.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        <section
          id="mengapa"
          aria-labelledby="mengapa-heading"
          className="mx-auto max-w-[1200px] scroll-mt-24 px-4 pt-20 sm:px-6"
        >
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.16em] text-brand-700 uppercase">
                Mengapa PejuangLoker
              </p>
              <h2
                id="mengapa-heading"
                className="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl"
              >
                Informasi kerja yang bisa kamu percaya.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-brand-950/55 sm:text-base">
                Kami mengutamakan kualitas informasi daripada jumlah lowongan.
                Sumber, tanggal, dan status adalah bagian dari data, bukan
                dekorasi.
              </p>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {VALUES.map((value, index) => {
              const Icon = value.icon;
              return (
                <Reveal
                  key={value.title}
                  className="h-full"
                  delay={index * 0.08}
                >
                  <article className="group h-full rounded-2xl border border-black/[0.05] bg-white p-6 shadow-[0_1px_2px_rgba(16,36,46,0.03)] transition hover:-translate-y-1 hover:border-brand-500/20 hover:shadow-popover">
                    <span
                      className={`flex size-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-110 ${value.accent}`}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold">
                      {value.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-brand-950/55">
                      {value.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </section>

        <section
          id="cara-kerja"
          aria-labelledby="cara-kerja-heading"
          className="mx-auto max-w-[1200px] scroll-mt-24 px-4 pt-20 sm:px-6"
        >
          <div className="rounded-3xl border border-black/[0.05] bg-white p-6 sm:p-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.16em] text-brand-700 uppercase">
                Cara kerja
              </p>
              <h2
                id="cara-kerja-heading"
                className="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl"
              >
                Dari pencarian sampai progres lamaran.
              </h2>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <Reveal key={step.number} delay={index * 0.08}>
                    <div className="relative">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl font-extrabold tracking-tight text-brand-300">
                          {step.number}
                        </span>
                        <span className="flex size-9 items-center justify-center rounded-lg bg-brand-950 text-white">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                      </div>
                      <h3 className="mt-4 text-base font-semibold">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-brand-950/55">
                        {step.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="kategori-heading"
          className="mx-auto max-w-[1200px] px-4 pt-20 sm:px-6"
        >
          <Reveal>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-brand-700 uppercase">
                  Jelajahi
                </p>
                <h2
                  id="kategori-heading"
                  className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl"
                >
                  Kategori yang sering dicari
                </h2>
              </div>
              <Link
                href="/jobs"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
              >
                Lihat semua lowongan <ArrowRight className="size-4" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-5 flex flex-wrap gap-2">
            {CATEGORIES.map((category, index) => (
              <Reveal
                key={category.slug}
                delay={index * 0.04}
                className="inline-flex"
              >
                <Link
                  href={`/jobs?category=${category.slug}`}
                  className="rounded-full border border-black/[0.07] bg-white px-4 py-2 text-sm font-medium text-brand-950/65 transition hover:-translate-y-0.5 hover:border-brand-500/40 hover:text-brand-700"
                >
                  {category.name}
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 pt-20 sm:px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-brand-950 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
              <FloatingBlob
                className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-brand-500/25 blur-3xl"
                duration={13}
                distance={16}
              />
              <FloatingBlob
                className="pointer-events-none absolute -bottom-28 -left-10 size-64 rounded-full bg-brand-300/10 blur-3xl"
                duration={15}
                delay={0.8}
                distance={12}
              />
              <div className="relative">
                <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-medium text-white/70">
                  <CheckCircle2 className="size-3.5 text-brand-300" />
                  Gratis untuk pencari kerja
                </p>
                <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                  Mulai dari satu lowongan yang bisa kamu telusuri.
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/60">
                  Simpan lowongan, catat lamaran, dan pantau progres tanpa
                  kehilangan jejak sumber aslinya.
                </p>
                <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
                  <Link
                    href="/jobs"
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-brand-950 transition hover:-translate-y-0.5 hover:bg-white/90"
                  >
                    <Search className="size-4" /> Cari Lowongan
                  </Link>
                  <Link
                    href={session ? "/dashboard" : "/register"}
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    {session ? "Buka dashboard" : "Buat akun gratis"}{" "}
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="mx-auto mt-20 max-w-[1200px] px-4 pb-8 sm:px-6">
        <div className="grid gap-8 border-t border-black/[0.06] pt-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo href="/" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-950/50">
              Portal lowongan kerja untuk seluruh Indonesia. Sumber selalu
              ditampilkan, status tidak dikarang, dan data tracker tetap privat.
            </p>
          </div>

          <nav aria-label="Tautan pencarian kerja">
            <p className="text-xs font-semibold tracking-[0.14em] text-brand-950/40 uppercase">
              Cari kerja
            </p>
            <ul className="mt-3 space-y-2 text-sm text-brand-950/60">
              <li>
                <Link href="/jobs" className="transition hover:text-brand-700">
                  Semua lowongan
                </Link>
              </li>
              <li>
                <Link
                  href="/companies"
                  className="transition hover:text-brand-700"
                >
                  Direktori perusahaan
                </Link>
              </li>
              <li>
                <Link href="/saved" className="transition hover:text-brand-700">
                  Lowongan tersimpan
                </Link>
              </li>
              <li>
                <Link
                  href="/applications"
                  className="transition hover:text-brand-700"
                >
                  Lamaran saya
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Tautan akun">
            <p className="text-xs font-semibold tracking-[0.14em] text-brand-950/40 uppercase">
              Akun
            </p>
            <ul className="mt-3 space-y-2 text-sm text-brand-950/60">
              <li>
                <Link href="/login" className="transition hover:text-brand-700">
                  Masuk
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="transition hover:text-brand-700"
                >
                  Daftar gratis
                </Link>
              </li>
              <li>
                <Link
                  href="/settings/profile"
                  className="transition hover:text-brand-700"
                >
                  Profil & preferensi
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="transition hover:text-brand-700"
                >
                  Dashboard
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-black/[0.06] pt-5 text-xs text-brand-950/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} PejuangLoker. Sumber lowongan selalu
            ditampilkan.
          </p>
          <p className="inline-flex items-center gap-1.5">
            <Building2 className="size-3.5" /> Untuk pencari kerja di seluruh
            Indonesia
          </p>
        </div>
      </footer>
>>>>>>> Stashed changes
    </div>
  );
}
