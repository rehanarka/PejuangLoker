"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Globe2,
  LogOut,
  Settings,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import type { User } from "@pejuang-loker/shared";
import { apiFetch, errorMessage } from "@/lib/api";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function UserMenu({ user }: { user: User }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function logout() {
    setLoading(true);
    setError(null);
    try {
      await apiFetch("/auth/logout", { method: "POST" });
      setOpen(false);
      router.push("/");
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-2 pl-1 transition hover:bg-muted"
      >
        <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
          {getInitials(user.name)}
        </span>
        <span className="hidden max-w-28 truncate text-sm font-medium sm:block">
          {user.name.split(" ")[0]}
        </span>
        <ChevronDown
          className="size-3.5 text-muted-foreground"
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl border border-border bg-popover p-1.5 shadow-popover"
        >
          <div className="border-b border-border px-2.5 py-2">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
            {user.role === "ADMIN" ? (
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-secondary-foreground">
                <ShieldCheck className="size-3" /> Admin
              </span>
            ) : null}
          </div>
          <Link
            href="/settings/profile"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="mt-1 flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition hover:bg-muted"
          >
            <UserRound className="size-4 text-muted-foreground" /> Profil &
            preferensi
          </Link>
          <Link
            href="/settings/sources"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition hover:bg-muted"
          >
            <Globe2 className="size-4 text-muted-foreground" /> Referensi
            scraping
          </Link>
          <Link
            href="/applications"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition hover:bg-muted"
          >
            <Settings className="size-4 text-muted-foreground" /> Lamaran saya
          </Link>
          {user.role === "ADMIN" ? (
            <Link
              href="/admin"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition hover:bg-muted"
            >
              <ShieldCheck className="size-4 text-muted-foreground" /> Panel
              admin
            </Link>
          ) : null}
          {error ? (
            <p role="alert" className="px-2.5 py-1 text-xs text-destructive">
              {error}
            </p>
          ) : null}
          <button
            type="button"
            role="menuitem"
            onClick={logout}
            disabled={loading}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-destructive transition hover:bg-destructive/10",
              loading && "opacity-60",
            )}
          >
            <LogOut className="size-4" /> {loading ? "Keluar..." : "Keluar"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
