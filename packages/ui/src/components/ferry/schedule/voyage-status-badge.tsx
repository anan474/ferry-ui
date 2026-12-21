import * as React from "react"
import type { VoyageStatus } from "@ferry-ui/core/schemas"
import { cn } from "cn"

import { Badge } from "@workspace/ui/components/badge"

const DEFAULT_STATUS_LABELS: Record<VoyageStatus, string> = {
  scheduled: "Scheduled",
  boarding: "Boarding",
  final_call: "Final Call",
  delayed: "Delayed",
  departed: "Departed",
  cancelled: "Cancelled",
}

const STATUS_TOKEN_STYLES: Record<
  VoyageStatus,
  { solid: string; subtle: string }
> = {
  scheduled: {
    solid:
      "bg-(--status-scheduled) text-(--status-scheduled-foreground)",
    subtle:
      "bg-(--status-scheduled-subtle) text-(--status-scheduled-subtle-foreground)",
  },
  boarding: {
    solid:
      "bg-(--status-boarding) text-(--status-boarding-foreground)",
    subtle:
      "bg-(--status-boarding-subtle) text-(--status-boarding-subtle-foreground)",
  },
  final_call: {
    solid:
      "bg-(--status-final-call) text-(--status-final-call-foreground)",
    subtle:
      "bg-(--status-final-call-subtle) text-(--status-final-call-subtle-foreground)",
  },
  delayed: {
    solid:
      "bg-(--status-delayed) text-(--status-delayed-foreground)",
    subtle:
      "bg-(--status-delayed-subtle) text-(--status-delayed-subtle-foreground)",
  },
  departed: {
    solid:
      "bg-(--status-departed) text-(--status-departed-foreground)",
    subtle:
      "bg-(--status-departed-subtle) text-(--status-departed-subtle-foreground)",
  },
  cancelled: {
    solid:
      "bg-(--status-cancelled) text-(--status-cancelled-foreground)",
    subtle:
      "bg-(--status-cancelled-subtle) text-(--status-cancelled-subtle-foreground)",
  },
}

export interface VoyageStatusBadgeProps
  extends Omit<React.ComponentProps<typeof Badge>, "variant"> {
  status: VoyageStatus
  delayMinutes?: number
  emphasis?: "subtle" | "solid"
  labels?: Partial<Record<VoyageStatus, string>>
}

export function VoyageStatusBadge({
  status,
  delayMinutes,
  emphasis = "subtle",
  labels,
  className,
  ...props
}: VoyageStatusBadgeProps) {
  const baseLabel = labels?.[status] ?? DEFAULT_STATUS_LABELS[status]
  const displayLabel =
    status === "delayed" && delayMinutes
      ? `${baseLabel} +${delayMinutes}m`
      : baseLabel

  return (
    <Badge
      data-slot="voyage-status-badge"
      data-status={status}
      variant="ghost"
      className={cn(
        "font-medium",
        STATUS_TOKEN_STYLES[status][emphasis],
        className
      )}
      {...props}
    >
      {displayLabel}
    </Badge>
  )
}
