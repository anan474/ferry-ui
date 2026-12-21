"use client"

import type { FerryDensity, OccupancyMetrics } from "@ferry-ui/core/schemas"
import { cn } from "cn"
import { GaugeIcon } from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Progress } from "@workspace/ui/components/progress"

export interface OccupancyBarometerLabels {
  title?: string
  occupied?: string
  remaining?: string
  totalSeat?: string
  available?: string
  checkedIn?: string
  boarded?: string
  cancelled?: string
  advanceBooked?: string
  travelAgent?: string
  internal?: string
  online?: string
}

export interface OccupancyBarometerProps {
  metrics: OccupancyMetrics
  density?: FerryDensity
  labels?: OccupancyBarometerLabels
  className?: string
}

export function OccupancyBarometer({
  metrics,
  density = "default",
  labels,
  className,
}: OccupancyBarometerProps) {
  const occupied = Math.max(0, metrics.totalSeat - metrics.available)
  const rawPercent =
    metrics.totalSeat > 0 ? Math.round((occupied / metrics.totalSeat) * 100) : 0
  const percent = Math.min(100, Math.max(0, rawPercent))

  const isOverbooked = metrics.available < 0
  const isFull = metrics.available === 0 && metrics.totalSeat > 0
  const isNearFull = !isOverbooked && !isFull && rawPercent >= 85

  const statusLabel = isOverbooked
    ? "OVERBOOKED"
    : isFull
      ? "FULL"
      : isNearFull
        ? "NEAR FULL"
        : "AVAILABLE"

  const statusClass = isOverbooked || isFull
    ? "bg-destructive/15 text-destructive"
    : isNearFull
      ? "bg-(--status-delayed-subtle) text-(--status-delayed-subtle-foreground)"
      : "bg-(--status-boarding-subtle) text-(--status-boarding-subtle-foreground)"

  const tiles: Array<{
    key: string
    label: string
    value: number
    accentClass: string
    valueClass: string
  }> = [
    {
      key: "totalSeat",
      label: labels?.totalSeat ?? "Total Seat",
      value: metrics.totalSeat,
      accentClass: "border-b-border",
      valueClass: "text-foreground",
    },
    {
      key: "available",
      label: labels?.available ?? "Available",
      value: metrics.available,
      accentClass: "border-b-(--status-boarding)",
      valueClass: isOverbooked ? "text-destructive" : "text-(--status-boarding-subtle-foreground)",
    },
    {
      key: "checkedIn",
      label: labels?.checkedIn ?? "Check-In",
      value: metrics.checkedIn,
      accentClass: "border-b-primary",
      valueClass: "text-primary",
    },
    {
      key: "boarded",
      label: labels?.boarded ?? "Boarded",
      value: metrics.boarded,
      accentClass: "border-b-(--status-scheduled)",
      valueClass: "text-(--status-scheduled-subtle-foreground)",
    },
    {
      key: "cancelled",
      label: labels?.cancelled ?? "Cancelled",
      value: metrics.cancelled,
      accentClass: "border-b-destructive",
      valueClass: "text-destructive",
    },
    {
      key: "advanceBooked",
      label: labels?.advanceBooked ?? "Advance",
      value: metrics.advanceBooked,
      accentClass: "border-b-(--status-delayed)",
      valueClass: "text-(--status-delayed-subtle-foreground)",
    },
    {
      key: "travelAgent",
      label: labels?.travelAgent ?? "Agent",
      value: metrics.travelAgent,
      accentClass: "border-b-primary/70",
      valueClass: "text-foreground",
    },
    {
      key: "internal",
      label: labels?.internal ?? "Internal",
      value: metrics.internal,
      accentClass: "border-b-muted-foreground",
      valueClass: "text-muted-foreground",
    },
    {
      key: "online",
      label: labels?.online ?? "Online",
      value: metrics.online,
      accentClass: "border-b-primary",
      valueClass: "text-primary",
    },
  ]

  return (
    <section
      data-slot="occupancy-barometer"
      data-density={density}
      aria-label={labels?.title ?? "Occupancy barometer"}
      className={cn(
        "flex flex-col gap-2.5 rounded-xl border bg-card p-3",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <GaugeIcon className="size-4 text-primary" />
          <span className="text-xs font-semibold tracking-tight">
            {labels?.title ?? "Occupancy Barometer"}
          </span>
          <Progress
            value={percent}
            aria-label="Vessel occupancy percentage"
            className="w-24 sm:w-32"
          />
          <span className="font-mono text-xs font-semibold text-primary">
            {rawPercent}%
          </span>
          <Badge variant="ghost" className={cn("text-[10px]", statusClass)}>
            {statusLabel}
          </Badge>
        </div>
        <div className="text-xs text-muted-foreground">
          {labels?.occupied ?? "Occupied"}:{" "}
          <strong className="font-mono text-foreground">{occupied}</strong> /{" "}
          <span className="font-mono">{metrics.totalSeat}</span> ·{" "}
          {labels?.remaining ?? "Left"}:{" "}
          <strong
            className={cn(
              "font-mono",
              isOverbooked
                ? "text-destructive"
                : "text-(--status-boarding-subtle-foreground)"
            )}
          >
            {metrics.available}
          </strong>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5 lg:grid-cols-9">
        {tiles.map((tile) => (
          <div
            key={tile.key}
            className={cn(
              "flex flex-col items-center justify-center rounded-lg border border-b-2 bg-muted/30 px-2 py-1.5",
              tile.accentClass
            )}
          >
            <span className="truncate text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
              {tile.label}
            </span>
            <span
              className={cn(
                "font-mono text-base font-bold tabular-nums",
                tile.valueClass
              )}
            >
              {tile.value}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
