"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  ClipboardList,
  Compass,
  CopyCheck,
  Flag,
  Globe2,
  LayoutDashboard,
  LifeBuoy,
  ScrollText,
  Search,
  ShieldCheck,
  Upload,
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

interface NavGroup {
  id: string;
  label: string;
  icon: LucideIcon;
  items: NavItem[];
}

const discoverNav: NavItem[] = [
  { href: "/jobs", label: "Lowongan", icon: Search },
  { href: "/companies", label: "Perusahaan", icon: Building2 },
];

const careerNav: NavItem[] = [
  { href: "/saved", label: "Tersimpan", icon: Bookmark },
  { href: "/applications", label: "Lamaran Saya", icon: ClipboardList },
];

const adminNav: NavItem[] = [
  { href: "/admin", label: "Ringkasan Admin", icon: LayoutDashboard, exact: true },
  { href: "/admin/jobs", label: "Kelola Lowongan", icon: BriefcaseBusiness },
  { href: "/admin/imports", label: "Import Data", icon: Upload },
  { href: "/admin/sources", label: "Sumber Scraping", icon: Globe2 },
  { href: "/admin/duplicates", label: "Review Duplikat", icon: CopyCheck },
  { href: "/admin/reports", label: "Laporan Loker", icon: Flag },
  { href: "/admin/audit-logs", label: "Audit Log", icon: ScrollText },
];

function NavLink({
  item,
  active,
  collapsed,
  nested,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  collapsed: boolean;
  nested?: boolean;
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
        nested && !collapsed && "ml-2",
      )}
    >
      <Icon className="size-[18px] shrink-0" aria-hidden="true" />
      <span className={cn("truncate", collapsed && "lg:hidden")}>
        {item.label}
      </span>
    </Link>
  );
}

function NavGroupSection({
  group,
  pathname,
  collapsed,
  open,
  onToggle,
  onNavigate,
}: {
  group: NavGroup;
  pathname: string;
  collapsed: boolean;
  open: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}) {
  const Icon = group.icon;
  const active = group.items.some((item) => isActive(pathname, item));

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        title={collapsed ? group.label : undefined}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition",
          "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
          active && "text-sidebar-foreground",
          collapsed && "lg:justify-center lg:px-2",
        )}
      >
        <Icon className="size-[18px] shrink-0" aria-hidden="true" />
        <span className={cn("flex-1 truncate text-left", collapsed && "lg:hidden")}>
          {group.label}
        </span>
        <ChevronDown
          className={cn(
            "size-3.5 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
            collapsed && "lg:hidden",
          )}
          aria-hidden="true"
        />
      </button>

      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-1 pb-1">
            {group.items.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                active={isActive(pathname, item)}
                collapsed={collapsed}
                nested
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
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
}: {
  user: User | null;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const isAdmin = user?.role === "ADMIN";
  const [groupOverrides, setGroupOverrides] = useState<Record<string, boolean>>(
    {},
  );

  const groups: NavGroup[] = [
    { id: "discover", label: "Jelajahi", icon: Compass, items: discoverNav },
    ...(user
      ? [
          {
            id: "career",
            label: "Karier",
            icon: BriefcaseBusiness,
            items: careerNav,
          } satisfies NavGroup,
        ]
      : []),
    ...(isAdmin
      ? [
          {
            id: "admin",
            label: "Admin",
            icon: ShieldCheck,
            items: adminNav,
          } satisfies NavGroup,
        ]
      : []),
  ];

  const activeGroup = groups.find((group) =>
    group.items.some((item) => isActive(pathname, item)),
  )?.id;

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  function isGroupOpen(id: string) {
    return groupOverrides[id] ?? id === activeGroup;
  }

  function toggleGroup(id: string) {
    setGroupOverrides((current) => ({
      ...current,
      [id]: !(current[id] ?? id === activeGroup),
    }));
  }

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
          "fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-sidebar-border bg-sidebar/95 backdrop-blur-xl transition-transform duration-200 lg:z-30 lg:w-[var(--sidebar-w)] lg:translate-x-0",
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
            <div className="space-y-1 pt-3">
              <NavLink
                item={{
                  href: "/dashboard",
                  label: "Dashboard",
                  icon: LayoutDashboard,
                  exact: true,
                }}
                active={pathname === "/dashboard"}
                collapsed={collapsed}
                onNavigate={onCloseMobile}
              />
            </div>
          ) : null}

          <div className="space-y-2 pt-3">
            {groups.map((group) => (
              <NavGroupSection
                key={group.id}
                group={group}
                pathname={pathname}
                collapsed={collapsed}
                open={isGroupOpen(group.id)}
                onToggle={() => toggleGroup(group.id)}
                onNavigate={onCloseMobile}
              />
            ))}
          </div>
        </nav>

        <div className="shrink-0 border-t border-sidebar-border p-3">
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
        </div>
      </aside>
    </>
  );
}
