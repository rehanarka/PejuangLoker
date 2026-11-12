import Link from "next/link";
import type { JobStatus } from "@pejuang-loker/shared";
import { Badge } from "@/components/ui/badge";
import { JOB_STATUS_LABELS, JOB_STATUS_STYLES } from "@/lib/labels";
import { cn } from "@/lib/utils";

export function JobStatusBadge({
  status,
  className,
}: {
  status: JobStatus;
  className?: string;
}) {
  return (
    <Badge className={cn(JOB_STATUS_STYLES[status], className)}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {JOB_STATUS_LABELS[status]}
    </Badge>
  );
}

export function StatusBadgeLink({
  status,
  href,
  className,
}: {
  status: JobStatus;
  href: string;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("inline-flex", className)}>
      <JobStatusBadge status={status} />
    </Link>
  );
}
