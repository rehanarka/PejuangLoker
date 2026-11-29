"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BriefcaseBusiness, ChevronDown, ChevronUp } from "lucide-react";
import type { User } from "@pejuang-loker/shared";
import { Logo } from "@/components/layout/logo";
import { getInitials } from "@/lib/format";

const NAV_LINKS = [
  { href: "/jobs", label: "Lowongan" },
  { href: "/companies", label: "Perusahaan" },
];

export function LandingNav({ user }: { user: User | null }) {
  const [expanded, setExpanded] = useState(true);
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    function handleScroll() {
      const current = window.scrollY;

      if (lastScrollY.current <= 48 && current > 48) {
        setExpanded(false);
      }
      if (lastScrollY.current > 8 && current <= 8) {
        setExpanded(true);
      }

      lastScrollY.current = current;
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!expanded) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setExpanded(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setExpanded(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [expanded]);

  const spring = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 320, damping: 30 };

  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <motion.div
        ref={containerRef}
        layout
        transition={spring}
        className="rounded-full border border-black/[0.07] bg-white/85 p-1.5 shadow-[0_10px_30px_rgba(16,36,46,0.10)] backdrop-blur-xl"
      >
        {!expanded ? (
          <motion.button
            type="button"
            onClick={() => setExpanded(true)}
            aria-expanded={false}
            aria-label="Buka navigasi"
            initial={false}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 rounded-full py-1 pr-3 pl-1.5 transition hover:bg-brand-950/[0.04]"
          >
            <motion.span
              className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white"
              animate={reduceMotion ? undefined : { rotate: [0, -5, 0, 5, 0] }}
              transition={{
                duration: 7,
                repeat: Infinity,
                repeatDelay: 2,
                ease: "easeInOut",
              }}
            >
              <BriefcaseBusiness className="size-4" aria-hidden="true" />
            </motion.span>
            <span className="text-[15px] font-extrabold tracking-tight text-brand-950">
              Pejuang<span className="text-primary">Loker</span>
            </span>
            <ChevronDown
              className="size-4 text-brand-950/35"
              aria-hidden="true"
            />
          </motion.button>
        ) : (
          <motion.div
            key="expanded"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative flex w-[calc(100vw-3rem)] max-w-[920px] flex-col gap-2 px-1 py-1 sm:w-auto sm:flex-row sm:items-center sm:gap-1 sm:py-0"
          >
            <div className="flex items-center justify-between gap-2 pr-8 sm:pr-0">
              <Logo href="/" onClick={() => setExpanded(false)} />
            </div>

            <nav
              aria-label="Navigasi utama"
              className="flex flex-col gap-1 border-t border-black/[0.05] pt-2 sm:flex-row sm:items-center sm:border-0 sm:pt-0"
            >
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setExpanded(false)}
                  className="rounded-full px-3 py-2 text-sm font-medium text-brand-950/60 transition hover:bg-brand-950/[0.04] hover:text-brand-950 sm:whitespace-nowrap"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex flex-col gap-2 border-t border-black/[0.05] pt-2 sm:ml-1 sm:flex-row sm:items-center sm:border-0 sm:pt-0">
              {user ? (
                <>
                  <span className="flex size-8 items-center justify-center rounded-full bg-brand-700 text-[11px] font-bold text-white">
                    {getInitials(user.name)}
                  </span>
                  <Link
                    href="/dashboard"
                    onClick={() => setExpanded(false)}
                    className="rounded-full bg-brand-950 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-brand-900"
                  >
                    Dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setExpanded(false)}
                    className="rounded-full px-4 py-2 text-center text-sm font-semibold text-brand-950/70 transition hover:bg-brand-950/[0.04] hover:text-brand-950"
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setExpanded(false)}
                    className="rounded-full bg-brand-950 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-brand-900"
                  >
                    Daftar
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="Tutup navigasi"
              className="absolute top-1 right-1 inline-flex size-8 items-center justify-center rounded-full text-brand-950/45 transition hover:bg-brand-950/[0.05] hover:text-brand-950 sm:static sm:ml-1"
            >
              <ChevronUp className="size-4" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </motion.div>

      <AnimatePresence>
        {expanded ? (
          <motion.button
            type="button"
            aria-label="Tutup navigasi"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExpanded(false)}
            className="fixed inset-0 -z-10"
            tabIndex={-1}
          />
        ) : null}
      </AnimatePresence>
    </header>
  );
}
