"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AuthShowcase } from "@/components/auth/showcase";
import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";

export function AuthShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isRegister = pathname.startsWith("/register");

  return (
    <div className="auth-light min-h-svh bg-[#f7f8fa] p-3 sm:p-4">
      <div
        className={cn(
          "mx-auto grid min-h-[calc(100svh-1.5rem)] max-w-[1400px] overflow-hidden rounded-[28px] border border-black/[0.06] bg-white shadow-[0_20px_60px_rgba(16,36,46,0.08)] sm:min-h-[calc(100svh-2rem)]",
          isRegister
            ? "md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]"
            : "md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]",
        )}
      >
        <div
          className={cn(
            "flex flex-col px-6 py-7 sm:px-8 lg:px-12 xl:px-16",
            isRegister ? "md:order-2" : "md:order-1",
          )}
        >
          <Logo href="/" />

          <main className="flex flex-1 items-center justify-center py-10">
            <div className="w-full max-w-md">{children}</div>
          </main>

          <footer className="flex flex-col gap-1 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} PejuangLoker</span>
            <span>Sumber lowongan selalu ditampilkan.</span>
          </footer>
        </div>

        <AuthShowcase className={isRegister ? "md:order-1" : "md:order-2"} />
      </div>
    </div>
  );
}
