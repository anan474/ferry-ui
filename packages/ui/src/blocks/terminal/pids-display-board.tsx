"use client"

import * as React from "react"
import type { PidsBoardMode, PidsRow } from "@ferry-ui/core/schemas"
import { formatPortTime } from "@ferry-ui/core/utils"
import { cn } from "cn"
import { Maximize2Icon, Minimize2Icon, ShipIcon } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group"

import { VoyageStatusBadge } from "../../components/ferry/schedule/voyage-status-badge"

const MODE_TITLES: Record<PidsBoardMode, string> = {
  departures: "DEPARTURES",
  arrivals: "ARRIVALS",
  combined: "DEPARTURES & ARRIVALS",
}

export interface PidsDisplayBoardProps {
  terminalName: string
  terminalCode: string
  timezone: string
  rows: PidsRow[]
  mode?: PidsBoardMode
  onModeChange?: (mode: PidsBoardMode) => void
  showModeSwitcher?: boolean
  theme?: "dark" | "light" | "high"
  pageSize?: number
  rotateIntervalMs?: number
  announcement?: string
  /** Optional deterministic ISO timestamp override for stories and tests */
  nowIso?: string
  className?: string
}

export function PidsDisplayBoard({
  terminalName,
  terminalCode,
  timezone,
  rows,
  mode: controlledMode,
  onModeChange,
  showModeSwitcher = true,
  theme = "dark",
  pageSize = 6,
  rotateIntervalMs = 8000,
  announcement,
  nowIso,
  className,
}: PidsDisplayBoardProps) {
  const [internalMode, setInternalMode] =
    React.useState<PidsBoardMode>("departures")
  const activeMode = controlledMode ?? internalMode
  const setMode = (next: PidsBoardMode) => {
    if (onModeChange) onModeChange(next)
    else setInternalMode(next)
    setPageIndex(0)
  }

  const [tickIso, setTickIso] = React.useState(
    () => nowIso ?? new Date().toISOString()
  )
  const [pageIndex, setPageIndex] = React.useState(0)
  const [isFullscreen, setIsFullscreen] = React.useState(false)
  const rootRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (nowIso) return
    const timer = window.setInterval(() => {
      setTickIso(new Date().toISOString())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [nowIso])

  const effectiveTickIso = nowIso ?? tickIso

  const filteredRows = React.useMemo(() => {
    if (activeMode === "combined") return rows
    const targetDir = activeMode === "departures" ? "departure" : "arrival"
    return rows.filter((row) => row.direction === targetDir)
  }, [activeMode, rows])

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize))
  const safePageIndex = pageIndex % totalPages

  React.useEffect(() => {
    if (rotateIntervalMs <= 0 || totalPages <= 1) return
    const timer = window.setInterval(() => {
      setPageIndex((prev) => (prev + 1) % totalPages)
    }, rotateIntervalMs)
    return () => window.clearInterval(timer)
  }, [rotateIntervalMs, totalPages])

  const pageRows = filteredRows.slice(
    safePageIndex * pageSize,
    safePageIndex * pageSize + pageSize
  )

  const clockText = React.useMemo(() => {
    try {
      return new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: timezone,
      }).format(new Date(effectiveTickIso))
    } catch {
      return effectiveTickIso.slice(11, 19)
    }
  }, [effectiveTickIso, timezone])

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement && rootRef.current?.requestFullscreen) {
      await rootRef.current.requestFullscreen()
      setIsFullscreen(true)
    } else if (document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  return (
    <div
      ref={rootRef}
      data-slot="pids-display-board"
      data-contrast={theme === "high" ? "high" : undefined}
      className={cn(
        theme === "dark" && "dark",
        "flex aspect-video min-h-[420px] w-full flex-col overflow-hidden rounded-2xl border bg-background text-foreground shadow-sm",
        className
      )}
    >
      {/* Top TV header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-card px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ShipIcon className="size-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-extrabold tracking-wide uppercase">
              {MODE_TITLES[activeMode]}
            </span>
            <span className="text-xs text-muted-foreground">
              {terminalName} ({terminalCode}) • {timezone}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {showModeSwitcher ? (
            <ToggleGroup
              aria-label="PIDS display mode"
              variant="outline"
              size="sm"
              value={[activeMode]}
              onValueChange={(next) => {
                const picked = next[0] as PidsBoardMode | undefined
                if (picked) setMode(picked)
              }}
            >
              <ToggleGroupItem value="departures">Departures</ToggleGroupItem>
              <ToggleGroupItem value="arrivals">Arrivals</ToggleGroupItem>
              <ToggleGroupItem value="combined">Combined</ToggleGroupItem>
            </ToggleGroup>
          ) : null}

          <span
            data-slot="pids-clock"
            className="font-mono text-2xl font-bold tracking-wider tabular-nums"
          >
            {clockText}
          </span>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            onClick={() => void toggleFullscreen()}
          >
            {isFullscreen ? (
              <Minimize2Icon className="size-4" />
            ) : (
              <Maximize2Icon className="size-4" />
            )}
          </Button>
        </div>
      </header>

      {/* Main sailing table */}
      <div className="flex-1 overflow-x-auto px-5 py-3">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              <th className="py-2 pr-3">Time</th>
              {activeMode === "combined" ? (
                <th className="py-2 pr-3">Dir</th>
              ) : null}
              <th className="py-2 pr-3">Voyage</th>
              <th className="py-2 pr-3">
                {activeMode === "arrivals"
                  ? "Origin"
                  : activeMode === "departures"
                    ? "Destination"
                    : "Port"}
              </th>
              <th className="py-2 pr-3">Operator / Vessel</th>
              <th className="py-2 pr-3">Gate / Berth</th>
              <th className="py-2 text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={activeMode === "combined" ? 7 : 6}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  No sailings scheduled.
                </td>
              </tr>
            ) : (
              pageRows.map((row) => {
                const isUrgent =
                  row.status === "boarding" || row.status === "final_call"
                return (
                  <tr
                    key={row.id}
                    className="border-b border-border/60 text-sm last:border-b-0"
                  >
                    <td className="py-3 pr-3 font-mono whitespace-nowrap tabular-nums">
                      <div className="flex flex-col">
                        <span className="text-base font-bold">
                          {formatPortTime(row.scheduledTime, timezone)}
                        </span>
                        {row.estimatedTime ? (
                          <span className="text-xs text-(--status-delayed-subtle-foreground)">
                            EST {formatPortTime(row.estimatedTime, timezone)}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    {activeMode === "combined" ? (
                      <td className="py-3 pr-3 font-mono text-xs font-bold uppercase">
                        {row.direction === "departure" ? "DEP" : "ARR"}
                      </td>
                    ) : null}
                    <td className="py-3 pr-3 font-mono text-base font-bold">
                      {row.voyageNumber}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-sm font-bold">
                          {row.portCode}
                        </span>
                        <span className="text-sm font-medium">
                          {row.portName}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">
                          {row.operatorName}
                        </span>
                        <span className="text-xs font-medium">
                          {row.vesselName}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 pr-3 font-mono text-sm font-semibold">
                      {row.gateOrBerth ?? "TBA"}
                    </td>
                    <td className="py-3 text-right">
                      <VoyageStatusBadge
                        status={row.status}
                        delayMinutes={row.delayMinutes}
                        emphasis="solid"
                        className={cn(isUrgent && "animate-pulse")}
                      />
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer pagination & optional ticker */}
      <footer className="flex items-center justify-between gap-3 border-t bg-card px-5 py-2 text-xs">
        <div className="min-w-0 flex-1 truncate font-medium">
          {announcement ? (
            <span data-slot="pids-ticker" className="tracking-wide">
              {announcement}
            </span>
          ) : (
            <span className="text-muted-foreground">
              Have your passport and boarding pass ready before proceeding to
              autogate.
            </span>
          )}
        </div>
        {totalPages > 1 ? (
          <div className="flex shrink-0 items-center gap-2 font-mono">
            <span data-slot="pids-page-indicator" className="tabular-nums">
              Page {safePageIndex + 1} / {totalPages}
            </span>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Show page ${idx + 1}`}
                  onClick={() => setPageIndex(idx)}
                  className={cn(
                    "size-2 rounded-full transition-colors",
                    idx === safePageIndex
                      ? "bg-primary"
                      : "bg-muted-foreground/30"
                  )}
                />
              ))}
            </div>
          </div>
        ) : null}
      </footer>
    </div>
  )
}
