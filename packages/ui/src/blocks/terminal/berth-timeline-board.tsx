"use client"

import * as React from "react"
import type {
  BerthDefinition,
  BerthStay,
  BerthStayStatus,
  FerryDensity,
} from "@ferry-ui/core/schemas"
import { formatPortTime } from "@ferry-ui/core/utils"
import { cn } from "cn"
import { AlertTriangleIcon, AnchorIcon } from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group"

const STAY_STATUS_STYLES: Record<BerthStayStatus, string> = {
  scheduled:
    "bg-(--status-scheduled-subtle) text-(--status-scheduled-subtle-foreground) border-(--status-scheduled)",
  berthed:
    "bg-(--status-boarding-subtle) text-(--status-boarding-subtle-foreground) border-(--status-boarding)",
  delayed:
    "bg-(--status-delayed-subtle) text-(--status-delayed-subtle-foreground) border-(--status-delayed)",
  departed:
    "bg-(--status-departed-subtle) text-(--status-departed-subtle-foreground) border-(--status-departed)",
  cancelled:
    "bg-(--status-cancelled-subtle) text-(--status-cancelled-subtle-foreground) border-(--status-cancelled)",
}

function detectConflicts(stays: BerthStay[]): Set<string> {
  const conflicts = new Set<string>()
  const byBerth = new Map<string, BerthStay[]>()
  for (const stay of stays) {
    if (stay.hasConflict) conflicts.add(stay.id)
    if (stay.status === "cancelled") continue
    const list = byBerth.get(stay.berthId) ?? []
    list.push(stay)
    byBerth.set(stay.berthId, list)
  }

  for (const list of byBerth.values()) {
    const sorted = [...list].sort(
      (a, b) =>
        new Date(a.arrivalTime).getTime() - new Date(b.arrivalTime).getTime()
    )
    for (let i = 0; i < sorted.length; i++) {
      const a = sorted[i]!
      const aEnd = new Date(a.departureTime).getTime()
      for (let j = i + 1; j < sorted.length; j++) {
        const b = sorted[j]!
        const bStart = new Date(b.arrivalTime).getTime()
        if (bStart < aEnd) {
          conflicts.add(a.id)
          conflicts.add(b.id)
        } else {
          break
        }
      }
    }
  }
  return conflicts
}

export interface BerthTimelineBoardProps {
  berths: BerthDefinition[]
  stays: BerthStay[]
  windowStartIso: string
  timezone: string
  nowIso?: string
  defaultHours?: 12 | 24
  density?: FerryDensity
  onSelectStay?: (stay: BerthStay) => void
  onReassignBerth?: (stayId: string, targetBerthId: string) => void
  className?: string
}

export function BerthTimelineBoard({
  berths,
  stays,
  windowStartIso,
  timezone,
  nowIso,
  defaultHours = 12,
  density = "compact",
  onSelectStay,
  onReassignBerth,
  className,
}: BerthTimelineBoardProps) {
  const [windowHours, setWindowHours] = React.useState<12 | 24>(defaultHours)
  const [selectedStayId, setSelectedStayId] = React.useState<string | null>(
    null
  )

  const startMs = new Date(windowStartIso).getTime()
  const totalMs = windowHours * 3_600_000
  const endMs = startMs + totalMs

  const conflictIds = React.useMemo(() => detectConflicts(stays), [stays])
  const selectedStay = stays.find((s) => s.id === selectedStayId) ?? null

  const hours = React.useMemo(() => {
    const step = windowHours === 24 ? 2 : 1
    const result: Array<{ offsetPct: number; label: string }> = []
    for (let h = 0; h < windowHours; h += step) {
      const iso = new Date(startMs + h * 3_600_000).toISOString()
      result.push({
        offsetPct: (h / windowHours) * 100,
        label: formatPortTime(iso, timezone),
      })
    }
    return result
  }, [startMs, timezone, windowHours])

  const nowMs = nowIso ? new Date(nowIso).getTime() : null
  const nowPct =
    nowMs !== null && nowMs >= startMs && nowMs <= endMs
      ? ((nowMs - startMs) / totalMs) * 100
      : null

  return (
    <Card
      size={density === "compact" ? "sm" : "default"}
      data-slot="berth-timeline-board"
      data-density={density}
      className={cn(className)}
    >
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          <AnchorIcon className="size-4 text-muted-foreground" />
          <span>Berth Occupancy & Turnaround Calls</span>
          {conflictIds.size > 0 ? (
            <Badge className="bg-(--status-cancelled-subtle) text-(--status-cancelled-subtle-foreground)">
              <AlertTriangleIcon data-icon="inline-start" />
              {conflictIds.size} overlapping
            </Badge>
          ) : null}
        </CardTitle>
        <CardDescription>
          Times shown in {timezone} • {windowHours}-hour berth allocation view
        </CardDescription>
        <CardAction>
          <ToggleGroup
            aria-label="Timeline window hours"
            variant="outline"
            size="sm"
            value={[String(windowHours)]}
            onValueChange={(next) => {
              const val = Number(next[0])
              if (val === 12 || val === 24) setWindowHours(val)
            }}
          >
            <ToggleGroupItem value="12">12h</ToggleGroupItem>
            <ToggleGroupItem value="24">24h</ToggleGroupItem>
          </ToggleGroup>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        <div className="overflow-x-auto rounded-xl border">
          <div className="min-w-[680px]">
            {/* Hour axis */}
            <div className="grid grid-cols-[9rem_1fr] border-b bg-muted/40 text-[11px] font-medium text-muted-foreground">
              <div className="px-3 py-2 uppercase">Berth / Jetty</div>
              <div className="relative h-8">
                {hours.map((tick) => (
                  <span
                    key={tick.offsetPct}
                    style={{ left: `${tick.offsetPct}%` }}
                    className="absolute top-1.5 border-l pl-1 font-mono tabular-nums"
                  >
                    {tick.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Berth rows */}
            {berths.map((berth) => {
              const berthStays = stays.filter((s) => s.berthId === berth.id)
              return (
                <div
                  key={berth.id}
                  data-slot="berth-row"
                  className="grid grid-cols-[9rem_1fr] border-b last:border-b-0"
                >
                  <div className="flex flex-col justify-center border-r bg-muted/20 px-3 py-3">
                    <span className="font-mono text-xs font-bold">
                      {berth.code}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {berth.name}
                    </span>
                    {berth.maxLengthMeters ? (
                      <span className="font-mono text-[10px] text-muted-foreground">
                        LOA ≤ {berth.maxLengthMeters}m
                      </span>
                    ) : null}
                  </div>

                  <div className="relative min-h-16 px-0 py-2">
                    {nowPct !== null ? (
                      <div
                        aria-hidden="true"
                        style={{ left: `${nowPct}%` }}
                        className="pointer-events-none absolute inset-y-0 z-10 w-px bg-(--status-final-call)"
                      />
                    ) : null}

                    {berthStays.map((stay) => {
                      const sMs = new Date(stay.arrivalTime).getTime()
                      const eMs = new Date(stay.departureTime).getTime()
                      if (eMs <= startMs || sMs >= endMs) return null

                      const clampedStart = Math.max(sMs, startMs)
                      const clampedEnd = Math.min(eMs, endMs)
                      const leftPct = ((clampedStart - startMs) / totalMs) * 100
                      const widthPct = Math.max(
                        ((clampedEnd - clampedStart) / totalMs) * 100,
                        6
                      )
                      const isConflict = conflictIds.has(stay.id)
                      const isSelected = selectedStayId === stay.id

                      return (
                        <button
                          key={stay.id}
                          type="button"
                          onClick={() => {
                            setSelectedStayId(stay.id)
                            onSelectStay?.(stay)
                          }}
                          style={{
                            left: `${leftPct}%`,
                            width: `${widthPct}%`,
                          }}
                          title={`${stay.voyageNumber} • ${stay.vesselName} (${formatPortTime(
                            stay.arrivalTime,
                            timezone
                          )}–${formatPortTime(stay.departureTime, timezone)})`}
                          className={cn(
                            "absolute top-2 bottom-2 flex flex-col justify-center overflow-hidden rounded-lg border px-2 text-left transition-all",
                            STAY_STATUS_STYLES[stay.status],
                            isConflict &&
                              "ring-2 ring-(--status-cancelled) ring-offset-1",
                            isSelected && "z-20 ring-2 ring-primary"
                          )}
                        >
                          <div className="flex items-center gap-1 truncate text-[11px] font-bold">
                            {isConflict ? (
                              <AlertTriangleIcon className="size-3 shrink-0 text-(--status-cancelled)" />
                            ) : null}
                            <span className="font-mono">
                              {stay.voyageNumber}
                            </span>
                          </div>
                          <span className="truncate text-[10px] opacity-90">
                            {formatPortTime(stay.arrivalTime, timezone)}–
                            {formatPortTime(stay.departureTime, timezone)}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Optional keyboard-first berth reassignment bar */}
        {selectedStay && onReassignBerth ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-muted/30 px-3 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-bold">
                {selectedStay.voyageNumber}
              </span>
              <span className="text-muted-foreground">
                {selectedStay.vesselName} ({selectedStay.operatorName})
              </span>
              {conflictIds.has(selectedStay.id) ? (
                <Badge className="bg-(--status-cancelled-subtle) text-(--status-cancelled-subtle-foreground)">
                  Conflict detected
                </Badge>
              ) : null}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Assign berth:</span>
              <Select
                value={selectedStay.berthId}
                onValueChange={(next) => {
                  if (next) onReassignBerth(selectedStay.id, next)
                }}
              >
                <SelectTrigger aria-label="Reassign berth" className="w-44">
                  <SelectValue>
                    {berths.find((b) => b.id === selectedStay.berthId)?.name ??
                      selectedStay.berthId}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {berths.map((berth) => (
                    <SelectItem key={berth.id} value={berth.id}>
                      {berth.code} — {berth.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
