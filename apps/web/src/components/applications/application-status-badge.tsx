import type { ApplicationStatus } from "@pejuang-loker/shared";
import { Badge } from "@/components/ui/badge";
import { APPLICATION_STATUS_LABELS, APPLICATION_STATUS_STYLES } from "@/lib/labels";
import { cn } from "@/lib/utils";

export function ApplicationStatusBadge({
  status,
  className,
}: {
  status: ApplicationStatus;
  className?: string;
}) {
  return (
    <Badge className={cn(APPLICATION_STATUS_STYLES[status], className)}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {APPLICATION_STATUS_LABELS[status]}
    </Badge>
  );
}
