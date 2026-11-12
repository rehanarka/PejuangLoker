import Link from "next/link";
import { BriefcaseBusiness } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  compact = false,
  inverted = false,
  className,
  href = "/jobs",
  onClick,
}: {
  compact?: boolean;
  inverted?: boolean;
  className?: string;
  href?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn("flex items-center gap-2.5 rounded-md", className)}
      aria-label="PejuangLoker — beranda"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
        <BriefcaseBusiness className="size-[18px]" aria-hidden="true" />
      </span>
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "text-[15px] font-extrabold tracking-tight",
              inverted ? "text-white" : "text-foreground",
            )}
          >
            Pejuang
            <span className={inverted ? "text-brand-300" : "text-primary"}>
              Loker
            </span>
          </span>
          <span
            className={cn(
              "mt-1 text-[10px] font-medium tracking-wide uppercase",
              inverted ? "text-white/55" : "text-muted-foreground",
            )}
          >
            Kerja lokal, jelas sumbernya
          </span>
        </span>
      ) : null}
    </Link>
  );
}
