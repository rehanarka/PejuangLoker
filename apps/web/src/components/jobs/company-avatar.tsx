import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function CompanyAvatar({
  name,
  logoUrl,
  className,
}: {
  name: string;
  logoUrl?: string | null;
  className?: string;
}) {
  if (logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logoUrl}
        alt={`Logo ${name}`}
        className={cn(
          "size-11 shrink-0 rounded-xl border border-border bg-card object-contain p-1",
          className,
        )}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-secondary text-sm font-bold text-secondary-foreground",
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
