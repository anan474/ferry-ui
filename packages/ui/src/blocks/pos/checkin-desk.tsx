"use client"

import * as React from "react"
import type {
  CheckinRecord,
  FerryDensity,
  OccupancyMetrics,
  Voyage,
} from "@ferry-ui/core/schemas"
import { cn } from "cn"
import {
  IdCardIcon,
  PlusIcon,
  PrinterIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  SearchIcon,
} from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent, CardHeader } from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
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
import { OccupancyBarometer } from "../../components/ferry/schedule/occupancy-barometer"
import { TripSelectorBar } from "../../components/ferry/schedule/trip-selector-bar"
import { SyncHealthBanner } from "../../components/ferry/terminal/sync-health-banner"

export type CheckinStatusFilter = "ALL" | "ACTIVE" | "CANCELLED"

export interface CheckinDeskProps {
  date: string
  onDateChange: (date: string) => void
  voyages: Voyage[]
  selectedVoyageId: string
  onVoyageChange: (voyageId: string) => void
  occupancy: OccupancyMetrics
  records: CheckinRecord[]
  isPastTrip?: boolean
  agents?: Array<{ id: string; label: string }>
  onSyncSchedules?: () => void
  onReconcile?: () => void
  onResendAllUnsynced?: () => void
  onResendRow?: (record: CheckinRecord) => void
  onReturnCheckin?: () => void
  onScanPassport?: () => void
  onNewReservation?: () => void
  onOpenManifest?: () => void
  onRefresh?: () => void
  onSelectRow?: (record: CheckinRecord) => void
  onPrintRow?: (record: CheckinRecord) => void
  selectedIds?: string[]
  onSelectedIdsChange?: (ids: string[]) => void
  onBulkCheckin?: (records: CheckinRecord[]) => void
  onTransferSelected?: (records: CheckinRecord[]) => void
  density?: FerryDensity
  className?: string
}

export function CheckinDesk({
  date,
  onDateChange,
  voyages,
  selectedVoyageId,
  onVoyageChange,
  occupancy,
  records,
  isPastTrip = false,
  agents = [],
  onSyncSchedules,
  onReconcile,
  onResendAllUnsynced,
  onResendRow,
  onReturnCheckin,
  onScanPassport,
  onNewReservation,
  onOpenManifest,
  onRefresh,
  onSelectRow,
  onPrintRow,
  selectedIds,
  onSelectedIdsChange,
  onBulkCheckin,
  onTransferSelected,
  density = "default",
  className,
}: CheckinDeskProps) {
  const showSelection = Boolean(
    onSelectedIdsChange || onBulkCheckin || onTransferSelected
  )
  const selectedSet = React.useMemo(
    () => new Set(selectedIds ?? []),
    [selectedIds]
  )
  const selectedRecords = React.useMemo(
    () => records.filter((r) => selectedSet.has(r.id)),
    [records, selectedSet]
  )
  const toggleRow = (id: string) => {
    if (!onSelectedIdsChange) return
    const next = new Set(selectedSet)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    onSelectedIdsChange(Array.from(next))
  }
  const [statusFilter, setStatusFilter] =
    React.useState<CheckinStatusFilter>("ALL")
  const [agentFilter, setAgentFilter] = React.useState<string>("ALL")
  const [searchQuery, setSearchQuery] = React.useState<string>("")

  const counts = React.useMemo(() => {
    const active = records.filter((r) => r.status !== "cancelled").length
    const cancelled = records.filter((r) => r.status === "cancelled").length
    const unsynced = records.filter(
      (r) => r.status !== "cancelled" && r.terminalSyncStatus !== "synced"
    ).length
    return { all: records.length, active, cancelled, unsynced }
  }, [records])

  const filteredRecords = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return records.filter((r) => {
      if (statusFilter === "ACTIVE" && r.status === "cancelled") return false
      if (statusFilter === "CANCELLED" && r.status !== "cancelled") return false
      if (agentFilter === "DIRECT" && r.agentName) return false
      if (
        agentFilter !== "ALL" &&
        agentFilter !== "DIRECT" &&
        r.agentName !== agentFilter
      ) {
        return false
      }
      if (!q) return true
      return (
        r.passengerName.toLowerCase().includes(q) ||
        r.passportNo.toLowerCase().includes(q) ||
        r.ticketNo.toLowerCase().includes(q) ||
        r.boardingPassNo.toLowerCase().includes(q)
      )
    })
  }, [records, statusFilter, agentFilter, searchQuery])

  const overbookedExcess =
    occupancy.available < 0 ? Math.abs(occupancy.available) : 0
  const totalRegistered = occupancy.totalSeat - occupancy.available

  return (
    <Card
      data-slot="checkin-desk"
      data-density={density}
      className={cn("overflow-hidden", className)}
    >
      <CardHeader className="flex flex-col gap-3 border-b bg-muted/20 pb-3">
        <OccupancyBarometer metrics={occupancy} density={density} />

        <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
          <TripSelectorBar
            date={date}
            onDateChange={onDateChange}
            voyages={voyages}
            selectedVoyageId={selectedVoyageId}
            onVoyageChange={onVoyageChange}
            showSync={Boolean(onSyncSchedules)}
            onSync={onSyncSchedules}
            showReconcile={Boolean(onReconcile)}
            onReconcile={onReconcile}
            isPastTrip={isPastTrip}
            density={density}
            className="flex-1"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {onReturnCheckin ? (
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Return check-in (F3)"
                title="Return check-in (F3)"
                onClick={onReturnCheckin}
              >
                <RotateCcwIcon />
              </Button>
            ) : null}
            {onScanPassport ? (
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Scan passport (F4)"
                title="Scan passport (F4)"
                onClick={onScanPassport}
              >
                <IdCardIcon />
              </Button>
            ) : null}
            {onNewReservation ? (
              <Button
                type="button"
                onClick={onNewReservation}
                title="New reservation (F2)"
              >
                <PlusIcon data-icon="inline-start" />
                Reservation
              </Button>
            ) : null}
            {onOpenManifest ? (
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Print manifest"
                title="Print manifest"
                onClick={onOpenManifest}
              >
                <PrinterIcon />
              </Button>
            ) : null}
            {onRefresh ? (
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Refresh check-in list"
                title="Refresh check-in list"
                onClick={onRefresh}
              >
                <RefreshCwIcon />
              </Button>
            ) : null}
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-3 pt-4">
        <SyncHealthBanner
          overbookedExcess={overbookedExcess}
          seatCapacity={occupancy.totalSeat}
          totalRegistered={totalRegistered}
          unsyncedCount={counts.unsynced}
          onResendAll={onResendAllUnsynced}
        />

        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <ToggleGroup
              aria-label="Check-in status filter"
              variant="outline"
              size="sm"
              value={[statusFilter]}
              onValueChange={(next) => {
                const value = next[0] as CheckinStatusFilter | undefined
                if (value) setStatusFilter(value)
              }}
            >
              <ToggleGroupItem value="ALL">All ({counts.all})</ToggleGroupItem>
              <ToggleGroupItem value="ACTIVE">
                Active ({counts.active})
              </ToggleGroupItem>
              <ToggleGroupItem value="CANCELLED">
                Cancelled ({counts.cancelled})
              </ToggleGroupItem>
            </ToggleGroup>

            <Select
              value={agentFilter}
              onValueChange={(next) => setAgentFilter(String(next ?? "ALL"))}
            >
              <SelectTrigger
                aria-label="Filter by travel agent"
                className="w-52"
              >
                <SelectValue placeholder="All Travel Agents" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Travel Agents</SelectItem>
                <SelectItem value="DIRECT">Direct / Counter</SelectItem>
                {agents.map((agent) => (
                  <SelectItem key={agent.id} value={agent.label}>
                    {agent.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="relative w-full md:w-64">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search passenger, passport, or ticket"
              placeholder="Search name, passport, ticket..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="pl-8"
            />
          </div>
        </div>

        {showSelection && selectedSet.size > 0 ? (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs">
            <span className="font-medium">
              {selectedSet.size} selected
            </span>
            <div className="flex items-center gap-2">
              {onBulkCheckin ? (
                <Button
                  type="button"
                  size="xs"
                  data-agent-confirm="bulk-checkin"
                  onClick={() => onBulkCheckin(selectedRecords)}
                >
                  Bulk check-in
                </Button>
              ) : null}
              {onTransferSelected ? (
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  data-agent-confirm="transfer-manifest"
                  onClick={() => onTransferSelected(selectedRecords)}
                >
                  Transfer selected
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b bg-muted/40 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                {showSelection ? <th className="w-9 px-3 py-2" /> : null}
                <th className="px-3 py-2">No.</th>
                <th className="px-3 py-2">Boarding Pass</th>
                <th className="px-3 py-2">Terminal BP</th>
                <th className="px-3 py-2">Ticket No</th>
                <th className="px-3 py-2">Passenger Name</th>
                <th className="px-3 py-2">Passport No</th>
                <th className="px-3 py-2">Nationality</th>
                <th className="px-3 py-2">Travel Agent</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={showSelection ? 11 : 10}
                    className="px-3 py-8 text-center text-muted-foreground"
                  >
                    No passenger records match the current filter.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((row, idx) => (
                  <tr
                    key={row.id}
                    className="hover:bg-muted/25"
                  >
                    {showSelection ? (
                      <td className="px-3 py-2">
                        <input
                          type="checkbox"
                          aria-label={`Select ${row.passengerName}`}
                          checked={selectedSet.has(row.id)}
                          onChange={() => toggleRow(row.id)}
                          className="size-4 accent-primary"
                        />
                      </td>
                    ) : null}
                    <td className="px-3 py-2 font-mono text-muted-foreground">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2 font-mono font-medium">
                      {row.boardingPassNo}
                    </td>
                    <td className="px-3 py-2">
                      {row.terminalSyncStatus === "synced" ? (
                        <Badge
                          variant="ghost"
                          className="bg-(--status-boarding-subtle) text-(--status-boarding-subtle-foreground)"
                        >
                          Synced
                        </Badge>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <Badge variant="destructive">
                            {row.terminalSyncStatus === "failed"
                              ? "Failed"
                              : "Pending"}
                          </Badge>
                          {onResendRow ? (
                            <Button
                              type="button"
                              size="xs"
                              variant="outline"
                              aria-label={`Resend ${row.boardingPassNo} to terminal`}
                              onClick={() => onResendRow(row)}
                            >
                              Resend
                            </Button>
                          ) : null}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 font-mono">{row.ticketNo}</td>
                    <td className="px-3 py-2 font-medium">
                      {row.passengerName}
                    </td>
                    <td className="px-3 py-2 font-mono">{row.passportNo}</td>
                    <td className="px-3 py-2 font-mono">{row.nationality}</td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {row.agentName ?? "Direct"}
                    </td>
                    <td className="px-3 py-2">
                      <Badge
                        variant={
                          row.status === "cancelled"
                            ? "destructive"
                            : row.status === "boarded"
                              ? "default"
                              : "secondary"
                        }
                        className="capitalize"
                      >
                        {row.status.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 text-right">
                      <div className="inline-flex items-center gap-1">
                        {onSelectRow ? (
                          <Button
                            type="button"
                            size="xs"
                            variant="ghost"
                            aria-label={`Edit ${row.passengerName}`}
                            onClick={() => onSelectRow(row)}
                          >
                            Edit
                          </Button>
                        ) : null}
                        {onPrintRow ? (
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            aria-label={`Print boarding pass for ${row.passengerName}`}
                            onClick={() => onPrintRow(row)}
                          >
                            Print
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
