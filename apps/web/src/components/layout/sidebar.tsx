"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  CopyCheck,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  ScrollText,
  Search,
  Upload,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { User } from "@pejuang-loker/shared";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

const discoverNav: NavItem[] = [
  { href: "/jobs", label: "Cari Lowongan", icon: Search },
  { href: "/companies", label: "Perusahaan", icon: Building2 },
];

const careerNav: NavItem[] = [
  { href: "/saved", label: "Tersimpan", icon: Bookmark },
  { href: "/applications", label: "Lamaran Saya", icon: ClipboardList },
  { href: "/settings/profile", label: "Profil", icon: UserRound },
];

const adminNav: NavItem[] = [
  { href: "/admin/jobs", label: "Kelola Lowongan", icon: BriefcaseBusiness },
  { href: "/admin/imports", label: "Import Data", icon: Upload },
  { href: "/admin/duplicates", label: "Review Duplikat", icon: CopyCheck },
  { href: "/admin/audit-logs", label: "Audit Log", icon: ScrollText },
];

function NavLink({
  item,
  active,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
        "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        active &&
          "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm hover:bg-sidebar-primary hover:text-sidebar-primary-foreground",
        collapsed && "lg:justify-center lg:px-2",
      )}
    >
      <Icon className="size-[18px] shrink-0" aria-hidden="true" />
      <span className={cn("truncate", collapsed && "lg:hidden")}>{item.label}</span>
    </Link>
  );
}

function SectionLabel({
  children,
  collapsed,
}: {
  children: string;
  collapsed: boolean;
}) {
  return (
    <p
      className={cn(
        "px-3 pt-4 pb-1.5 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground/80 uppercase",
        collapsed && "lg:hidden",
      )}
    >
      {children}
    </p>
  );
}

function isActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function Sidebar({
  user,
  collapsed,
  mobileOpen,
  onCloseMobile,
  onLogout,
}: {
  user: User | null;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
}) {
  const pathname = usePathname();
  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-brand-950/40 backdrop-blur-[1px] lg:hidden"
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-sidebar-border bg-sidebar transition-transform duration-200 lg:z-30 lg:w-[var(--sidebar-w)] lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-sidebar-border px-4 lg:h-[72px]",
            collapsed && "lg:justify-center lg:px-3",
          )}
        >
          <Logo
            compact={collapsed}
            className={cn(collapsed && "lg:gap-0")}
            onClick={onCloseMobile}
          />
        </div>

        <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 pb-4">
          {user ? (
            <>
              <SectionLabel collapsed={collapsed}>Ringkasan</SectionLabel>
              <div className="space-y-1">
                <NavLink
                  item={{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true }}
                  active={isActive(pathname, { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true })}
                  collapsed={collapsed}
                  onNavigate={onCloseMobile}
                />
              </div>
            </>
          ) : null}

          <SectionLabel collapsed={collapsed}>Discover</SectionLabel>
          <div className="space-y-1">
            {discoverNav.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                active={isActive(pathname, item)}
                collapsed={collapsed}
                onNavigate={onCloseMobile}
              />
            ))}
          </div>

          {user ? (
            <>
              <SectionLabel collapsed={collapsed}>My Career</SectionLabel>
              <div className="space-y-1">
                {careerNav.map((item) => (
                  <NavLink
                    key={item.href}
                    item={item}
                    active={isActive(pathname, item)}
                    collapsed={collapsed}
                    onNavigate={onCloseMobile}
                  />
                ))}
              </div>
            </>
          ) : null}

          {isAdmin ? (
            <>
              <SectionLabel collapsed={collapsed}>Admin</SectionLabel>
              <div className="space-y-1">
                <NavLink
                  item={{ href: "/admin", label: "Ringkasan Admin", icon: LayoutDashboard, exact: true }}
                  active={pathname === "/admin"}
                  collapsed={collapsed}
                  onNavigate={onCloseMobile}
                />
                {adminNav.map((item) => (
                  <NavLink
                    key={item.href}
                    item={item}
                    active={isActive(pathname, item)}
                    collapsed={collapsed}
                    onNavigate={onCloseMobile}
                  />
                ))}
              </div>
            </>
          ) : null}
        </nav>

        <div className="shrink-0 border-t border-sidebar-border p-3">
          <div className="space-y-1">
            <Link
              href="mailto:halo@pejuanglokal.id"
              title={collapsed ? "Bantuan" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                collapsed && "lg:justify-center lg:px-2",
              )}
            >
              <LifeBuoy className="size-[18px]" aria-hidden="true" />
              <span className={cn(collapsed && "lg:hidden")}>Bantuan</span>
            </Link>
            {user ? (
              <button
                type="button"
                onClick={onLogout}
                title={collapsed ? "Keluar" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-sidebar-foreground/80 transition hover:bg-destructive/10 hover:text-destructive",
                  collapsed && "lg:justify-center lg:px-2",
                )}
              >
                <LogOut className="size-[18px]" aria-hidden="true" />
                <span className={cn(collapsed && "lg:hidden")}>Keluar</span>
              </button>
            ) : (
              <Link
                href="/login"
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  collapsed && "lg:justify-center lg:px-2",
                )}
              >
                <LogOut className="size-[18px]" aria-hidden="true" />
                <span className={cn(collapsed && "lg:hidden")}>Masuk</span>
              </Link>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
