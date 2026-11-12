import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon,
  hint,
  href,
  accent,
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
  hint?: string;
  href?: string;
  accent?: string;
}) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span
          className={cn(
            "flex size-9 items-center justify-center rounded-lg bg-secondary text-primary",
            accent,
          )}
        >
          {icon}
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </>
  );

  const className =
    "block rounded-xl border border-border bg-card p-5 shadow-card transition";

  if (href) {
    return (
      <Link href={href} className={cn(className, "hover:-translate-y-0.5 hover:shadow-popover")}>
        {content}
      </Link>
    );
  }

  return <div className={className}>{content}</div>;
}
