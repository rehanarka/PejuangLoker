"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { User } from "@pejuang-loker/shared";
import { apiFetch, errorMessage } from "@/lib/api";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function AppShell({
  user,
  children,
}: {
  user: User | null;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();

  async function logout() {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
      toast.success("Kamu sudah keluar.");
      router.push("/jobs");
      router.refresh();
    } catch (caught) {
      toast.error(errorMessage(caught));
    }
  }

  return (
    <div
      className="min-h-svh"
      style={{ "--sidebar-w": collapsed ? "76px" : "252px" } as CSSProperties}
    >
      <Sidebar
        user={user}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={logout}
      />
      <div className="flex min-h-svh flex-col transition-[padding] duration-200 lg:pl-[var(--sidebar-w)]">
        <Topbar
          user={user}
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed((value) => !value)}
          onOpenMobile={() => setMobileOpen(true)}
        />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
        <footer className="mx-auto w-full max-w-[1440px] px-4 pb-6 text-xs text-muted-foreground sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} PejuangLoker. Sumber lowongan selalu ditampilkan.</p>
            <p>Jember · Banyuwangi · Bondowoso · sekitarnya</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
