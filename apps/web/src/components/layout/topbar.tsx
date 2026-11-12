"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import type { User } from "@pejuang-loker/shared";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

const PAGE_LABELS: { match: (pathname: string) => boolean; label: string }[] = [
  { match: (p) => p === "/jobs", label: "Cari Lowongan" },
  { match: (p) => p.startsWith("/jobs/"), label: "Detail Lowongan" },
  { match: (p) => p.startsWith("/companies"), label: "Perusahaan" },
  { match: (p) => p === "/dashboard", label: "Dashboard" },
  { match: (p) => p.startsWith("/saved"), label: "Lowongan Tersimpan" },
  { match: (p) => p.startsWith("/applications"), label: "Lamaran Saya" },
  { match: (p) => p.startsWith("/settings/profile"), label: "Profil" },
  { match: (p) => p === "/admin", label: "Ringkasan Admin" },
  { match: (p) => p.startsWith("/admin/jobs"), label: "Kelola Lowongan" },
  { match: (p) => p.startsWith("/admin/imports"), label: "Import Data" },
  { match: (p) => p.startsWith("/admin/duplicates"), label: "Review Duplikat" },
  { match: (p) => p.startsWith("/admin/audit-logs"), label: "Audit Log" },
];

export function Topbar({
  user,
  collapsed,
  onToggleSidebar,
  onOpenMobile,
}: {
  user: User | null;
  collapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobile: () => void;
}) {
  const pathname = usePathname();
  const label =
    PAGE_LABELS.find((item) => item.match(pathname))?.label ?? "PejuangLoker";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-card/85 px-4 backdrop-blur-md lg:h-[72px] lg:px-6">
      <button
        type="button"
        onClick={onOpenMobile}
        aria-label="Buka menu navigasi"
        className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:bg-muted hover:text-foreground lg:hidden"
      >
        <Menu className="size-4" />
      </button>
      <button
        type="button"
        onClick={onToggleSidebar}
        aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
        aria-expanded={!collapsed}
        className="hidden size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:bg-muted hover:text-foreground lg:inline-flex"
      >
        {collapsed ? (
          <PanelLeftOpen className="size-4" />
        ) : (
          <PanelLeftClose className="size-4" />
        )}
      </button>

      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{label}</p>
        <p className="hidden text-[11px] text-muted-foreground sm:block">
          Informasi lowongan dengan sumber yang jelas
        </p>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          aria-label="Notifikasi"
          className="relative inline-flex size-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <Bell className="size-4" />
          <span className="absolute top-2 right-2 size-1.5 rounded-full bg-brand-500" />
        </button>

        <ThemeToggle />

        {user ? (
          <UserMenu user={user} />
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="hidden rounded-lg px-3 py-2 text-sm font-medium text-foreground transition hover:bg-muted sm:block"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
            >
              Daftar
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
