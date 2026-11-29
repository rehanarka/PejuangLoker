"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Bookmark,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  ExternalLink,
  LockKeyhole,
  MapPin,
  Search,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { IdleFloat, Sparkle } from "@/components/landing/motion";
import { cn } from "@/lib/utils";

type FactId = "source" | "status" | "tracker";

const FACTS: {
  id: FactId;
  icon: typeof ShieldCheck;
  title: string;
  description: string;
}[] = [
  {
    id: "source",
    icon: ShieldCheck,
    title: "Sumber selalu tercatat",
    description:
      "Setiap lowongan menyimpan URL sumber asli. Kamu bisa membuka dan memeriksa sendiri sebelum melamar.",
  },
  {
    id: "status",
    icon: Clock3,
    title: "Status tidak dikarang",
    description:
      "Waktu pemeriksaan terakhir ditampilkan. Lowongan yang kedaluwarsa atau ditutup diberi status yang jelas.",
  },
  {
    id: "tracker",
    icon: ClipboardList,
    title: "Karier tetap teratur",
    description:
      "Simpan lowongan dan catat progres lamaran. Catatan dan tracker bersifat privat untuk akunmu.",
  },
];

function SourceVisual() {
  return (
    <div className="w-[280px] rounded-2xl border border-white/70 bg-white p-4 text-left text-brand-950 shadow-2xl lg:w-[320px] xl:w-[340px]">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-pastel-mint text-emerald-700">
          <BriefcaseBusiness className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-wider text-brand-700/60 uppercase">
            Lowongan aktif
          </p>
          <p className="truncate text-sm font-bold">Staf Administrasi</p>
          <p className="truncate text-xs text-brand-950/50">
            PT Maju Bersama · Jakarta Selatan
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-medium">
        <span className="rounded-full bg-muted px-2 py-0.5">Full-time</span>
        <span className="rounded-full bg-muted px-2 py-0.5">Onsite</span>
        <span className="rounded-full bg-pastel-blue px-2 py-0.5">
          Rp 5–7 jt
        </span>
      </div>

      <div className="mt-3 rounded-xl border border-brand-500/15 bg-brand-50/70 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[10px] font-semibold text-brand-700">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Sumber tercatat
          </span>
          <span className="flex items-center gap-1 text-[10px] text-brand-950/45">
            loker.id <ExternalLink className="size-3" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-1 truncate text-[10px] text-brand-950/45">
          https://loker.id/lowongan/staf-administrasi
        </p>
      </div>

      <div className="mt-2 flex items-center gap-1.5 text-[10px] font-medium text-emerald-600">
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
        Diperiksa 2 jam lalu
      </div>
    </div>
  );
}

function StatusVisual() {
  return (
    <div className="w-[280px] rounded-2xl border border-white/70 bg-white p-4 text-left text-brand-950 shadow-2xl lg:w-[320px] xl:w-[340px]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold tracking-wider text-brand-700/60 uppercase">
            Status lowongan
          </p>
          <p className="mt-0.5 text-sm font-bold">Staf Administrasi</p>
        </div>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
          Aktif
        </span>
      </div>

      <div className="mt-4 space-y-2.5">
        <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2">
          <span className="flex items-center gap-2 text-[11px] text-brand-950/60">
            <Clock3 className="size-3.5 text-brand-700" aria-hidden="true" />
            Terakhir diperiksa
          </span>
          <span className="text-[11px] font-semibold">2 jam lalu</span>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2">
          <span className="flex items-center gap-2 text-[11px] text-brand-950/60">
            <MapPin className="size-3.5 text-brand-700" aria-hidden="true" />
            Lokasi
          </span>
          <span className="text-[11px] font-semibold">Jakarta Selatan</span>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-lg bg-amber-50 px-3 py-2">
          <span className="flex items-center gap-2 text-[11px] text-amber-700">
            <Clock3 className="size-3.5" aria-hidden="true" />
            Tenggat lamaran
          </span>
          <span className="text-[11px] font-semibold text-amber-700">
            3 hari lagi
          </span>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[10px] text-brand-950/45">
        <ShieldCheck className="size-3.5 text-brand-700" aria-hidden="true" />
        Status tidak diklaim aktif tanpa pemeriksaan.
      </p>
    </div>
  );
}

function TrackerVisual() {
  return (
    <div className="w-[280px] rounded-2xl border border-white/70 bg-white p-4 text-left text-brand-950 shadow-2xl lg:w-[320px] xl:w-[340px]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold tracking-wider text-brand-700/60 uppercase">
            Lamaran saya
          </p>
          <p className="mt-0.5 text-sm font-bold">Staf Administrasi</p>
        </div>
        <span className="flex size-7 items-center justify-center rounded-full bg-brand-50 text-brand-700">
          <LockKeyhole className="size-3.5" aria-hidden="true" />
        </span>
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-6 items-center justify-center rounded-full bg-emerald-500 text-white">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold">Dilamar</p>
            <p className="text-[10px] text-brand-950/45">12 Nov 2026</p>
          </div>
          <span className="text-[10px] font-medium text-emerald-600">
            Selesai
          </span>
        </div>
        <div className="ml-3 h-4 w-px bg-brand-500/20" />
        <div className="flex items-center gap-2.5">
          <span className="flex size-6 items-center justify-center rounded-full border-2 border-brand-500 bg-white text-brand-700">
            <Clock3 className="size-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold">Interview</p>
            <p className="text-[10px] text-brand-950/45">Senin, 10.00</p>
          </div>
          <span className="text-[10px] font-medium text-brand-700">Aktif</span>
        </div>
        <div className="ml-3 h-4 w-px bg-brand-500/10" />
        <div className="flex items-center gap-2.5 opacity-45">
          <span className="flex size-6 items-center justify-center rounded-full border border-brand-950/15 bg-white">
            <Wallet className="size-3.5" aria-hidden="true" />
          </span>
          <p className="text-[11px] font-semibold">Offer</p>
        </div>
      </div>

      <div className="mt-3 rounded-lg bg-muted/60 px-3 py-2 text-[10px] text-brand-950/50">
        Catatan privat: bawa portofolio saat interview.
      </div>
    </div>
  );
}

function FactVisual({ id }: { id: FactId }) {
  if (id === "status") return <StatusVisual />;
  if (id === "tracker") return <TrackerVisual />;
  return <SourceVisual />;
}

export function AuthShowcase({ className }: { className?: string }) {
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();
  const fact = FACTS[active];
  const FactIcon = fact.icon;

  function move(direction: -1 | 1) {
    setActive((index) => (index + direction + FACTS.length) % FACTS.length);
  }

  return (
    <aside
      className={cn(
        "relative hidden overflow-hidden bg-gradient-to-br from-[#173a4d] via-brand-700 to-brand-500 md:m-2 md:flex md:flex-col md:rounded-[24px]",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.45)_1px,transparent_0)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 size-80 rounded-full bg-white/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 size-72 rounded-full bg-brand-300/15 blur-3xl"
      />

      <Sparkle
        className="pointer-events-none absolute top-[18%] left-[16%] size-4 text-white/40"
        delay={0.4}
      />
      <Sparkle
        className="pointer-events-none absolute right-[18%] bottom-[26%] size-3 text-brand-300/60"
        delay={1.2}
      />

      <button
        type="button"
        onClick={() => move(-1)}
        aria-label="Fakta sebelumnya"
        className="absolute top-1/2 left-2 z-20 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/75 shadow-lg backdrop-blur transition hover:bg-white/20 hover:text-white active:scale-95 lg:left-3 lg:size-10"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => move(1)}
        aria-label="Fakta berikutnya"
        className="absolute top-1/2 right-2 z-20 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/75 shadow-lg backdrop-blur transition hover:bg-white/20 hover:text-white active:scale-95 lg:right-3 lg:size-10"
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>

      <div className="relative flex flex-1 flex-col items-center justify-center px-6 pt-10 pb-4">
        <div className="relative flex size-[300px] items-center justify-center lg:size-[330px] xl:size-[390px]">
          <div
            aria-hidden="true"
            className="absolute inset-6 rounded-full border border-white/15"
          />
          <div
            aria-hidden="true"
            className="absolute inset-16 rounded-full border border-white/10"
          />

          <IdleFloat
            className="absolute top-0 left-1/2 -translate-x-1/2"
            distance={5}
            duration={5.4}
          >
            <span className="flex size-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/80 backdrop-blur">
              <Search className="size-4" aria-hidden="true" />
            </span>
          </IdleFloat>
          <IdleFloat
            className="absolute top-14 right-1"
            distance={4}
            duration={6}
            delay={0.5}
          >
            <span className="flex size-12 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/80 backdrop-blur">
              <Building2 className="size-5" aria-hidden="true" />
            </span>
          </IdleFloat>
          <IdleFloat
            className="absolute bottom-16 left-0"
            distance={5}
            duration={5.8}
            delay={1}
          >
            <span className="flex size-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/80 backdrop-blur">
              <Bookmark className="size-4" aria-hidden="true" />
            </span>
          </IdleFloat>
          <IdleFloat
            className="absolute right-6 bottom-2"
            distance={4}
            duration={6.4}
            delay={0.3}
          >
            <span className="flex size-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/80 backdrop-blur">
              <BriefcaseBusiness className="size-4" aria-hidden="true" />
            </span>
          </IdleFloat>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={fact.id}
              initial={
                reduceMotion ? false : { opacity: 0, y: 14, scale: 0.98 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduceMotion ? undefined : { opacity: 0, y: -10, scale: 0.98 }
              }
              transition={{
                duration: reduceMotion ? 0 : 0.35,
                ease: "easeOut",
              }}
              className="relative z-10"
            >
              <FactVisual id={fact.id} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-md px-8 pb-8 text-center text-white">
        <p className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.16em] text-white/50 uppercase">
          <FactIcon className="size-3.5" aria-hidden="true" />
          Kenapa PejuangLoker
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${fact.id}-copy`}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: reduceMotion ? 0 : 0.3, ease: "easeOut" }}
          >
            <h2 className="mt-2 text-2xl font-bold tracking-tight">
              {fact.title}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-white/65">
              {fact.description}
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-5 flex items-center justify-center gap-2">
          {FACTS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Tampilkan fakta: ${item.title}`}
              aria-current={index === active ? "true" : undefined}
              className={cn(
                "h-1.5 rounded-full transition-all",
                index === active
                  ? "w-8 bg-white"
                  : "w-1.5 bg-white/35 hover:bg-white/60",
              )}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}
