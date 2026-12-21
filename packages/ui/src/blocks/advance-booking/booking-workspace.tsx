"use client"

import * as React from "react"
import type {
  AdvanceBookingPaxRow,
  AdvanceBookingSummary,
  FerryDensity,
} from "@ferry-ui/core/schemas"
import { cn } from "cn"
import {
  ArrowLeftIcon,
  ClockIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FolderOpenIcon,
  UploadIcon,
} from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent, CardHeader } from "@workspace/ui/components/card"
import { Progress } from "@workspace/ui/components/progress"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"

export interface BookingWorkspaceProps {
  booking: AdvanceBookingSummary
  passengers: AdvanceBookingPaxRow[]
  onBack?: () => void
  onExportDocx?: () => void
  onExportExcel?: () => void
  onImportExcel?: () => void
  onEditPassenger?: (row: AdvanceBookingPaxRow) => void
  onResizeCapacity?: () => void
  documentsSlot?: React.ReactNode
  density?: FerryDensity
  className?: string
}

export function BookingWorkspace({
  booking,
  passengers,
  onBack,
  onExportDocx,
  onExportExcel,
  onImportExcel,
  onEditPassenger,
  onResizeCapacity,
  documentsSlot,
  density = "default",
  className,
}: BookingWorkspaceProps) {
  const statusVariant =
    booking.status === "CONFIRMED"
      ? "default"
      : booking.status === "CANCELLED"
        ? "destructive"
        : "secondary"

  const namedPct =
    booking.allocatedSeats > 0
      ? Math.round((booking.namedPaxCount / booking.allocatedSeats) * 100)
      : 0

  return (
    <Card
      data-slot="booking-workspace"
      data-density={density}
      className={cn("overflow-hidden", className)}
    >
      {/* Top Operational Bar */}
      <CardHeader className="flex flex-col gap-3 border-b bg-muted/30 pb-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {onBack ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onBack}
            >
              <ArrowLeftIcon data-icon="inline-start" />
              Back
            </Button>
          ) : null}
          <span className="flex items-center gap-1.5 text-sm font-semibold">
            <FolderOpenIcon className="size-4 text-primary" />
            Reservation Workspace
          </span>
          <Badge variant="outline" className="font-mono text-xs">
            {booking.bookingNo}
          </Badge>
          <Badge variant="secondary" className="text-[11px]">
            {booking.tripType.replace("_", " ")}
          </Badge>
          <Badge variant={statusVariant} className="text-[11px]">
            {booking.status}
          </Badge>
          {booking.holdExpiresAt ? (
            <Badge
              variant="ghost"
              className="bg-(--status-delayed-subtle) text-(--status-delayed-subtle-foreground)"
            >
              <ClockIcon />
              Hold expires {booking.holdExpiresAt.slice(11, 16)} UTC
            </Badge>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {onExportDocx ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onExportDocx}
            >
              <FileTextIcon data-icon="inline-start" />
              Export DOCX
            </Button>
          ) : null}
          {onExportExcel ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onExportExcel}
            >
              <FileSpreadsheetIcon data-icon="inline-start" />
              Export Excel
            </Button>
          ) : null}
          {onImportExcel ? (
            <Button type="button" size="sm" onClick={onImportExcel}>
              <UploadIcon data-icon="inline-start" />
              Import Excel
            </Button>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <div>
            <strong className="text-foreground">{booking.routeLabel}</strong> ·{" "}
            {booking.departureDate}
            {booking.agentName ? ` · ${booking.agentName}` : ""}
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono">
            <span>
              Created: {booking.createdBy} ({booking.createdAt})
            </span>
            {booking.updatedBy ? (
              <span>
                · Updated: {booking.updatedBy} ({booking.updatedAt})
              </span>
            ) : null}
          </div>
        </div>

        <Tabs defaultValue="manifest" className="flex flex-col gap-3">
          <TabsList aria-label="Advance booking workspace sections">
            <TabsTrigger value="manifest">
              Manifest ({passengers.length})
            </TabsTrigger>
            <TabsTrigger value="capacity">Capacity</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>

          <TabsContent value="manifest">
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b bg-muted/40 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    <th className="px-3 py-2">Seat</th>
                    <th className="px-3 py-2">Passenger Name</th>
                    <th className="px-3 py-2">Passport No</th>
                    <th className="px-3 py-2">Nationality</th>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Validity</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {passengers.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/25">
                      <td className="px-3 py-2 font-mono font-medium">
                        #{row.seatNumber}
                      </td>
                      <td className="px-3 py-2 font-medium">
                        {row.passengerName ?? (
                          <span className="text-muted-foreground italic">
                            Unnamed slot
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 font-mono">
                        {row.passportNo ?? "—"}
                      </td>
                      <td className="px-3 py-2 font-mono">
                        {row.nationality ?? "—"}
                      </td>
                      <td className="px-3 py-2 uppercase">{row.category}</td>
                      <td className="px-3 py-2">
                        <Badge
                          variant={
                            row.validityTier === "strict_floor" ||
                            row.validityTier === "expired"
                              ? "destructive"
                              : row.validityTier === "advisory_ntl"
                                ? "secondary"
                                : "outline"
                          }
                          className="text-[10px]"
                        >
                          {row.validityTier.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 capitalize">
                        {row.status.replace("_", " ")}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {onEditPassenger ? (
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            aria-label={`Manage seat ${row.seatNumber}`}
                            onClick={() => onEditPassenger(row)}
                          >
                            {row.status === "unnamed" ? "Assign" : "Edit"}
                          </Button>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="capacity">
            <div className="flex flex-col gap-3 rounded-xl border bg-muted/20 p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border bg-card p-3">
                  <div className="text-xs text-muted-foreground">
                    Allocated seats
                  </div>
                  <div className="font-mono text-2xl font-bold">
                    {booking.allocatedSeats}
                  </div>
                </div>
                <div className="rounded-lg border bg-card p-3">
                  <div className="text-xs text-muted-foreground">
                    Named passengers
                  </div>
                  <div className="font-mono text-2xl font-bold">
                    {booking.namedPaxCount}
                  </div>
                </div>
                <div className="rounded-lg border bg-card p-3">
                  <div className="text-xs text-muted-foreground">
                    Checked in
                  </div>
                  <div className="font-mono text-2xl font-bold">
                    {booking.checkedInCount}
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Manifest completion</span>
                  <span className="font-mono font-medium text-foreground">
                    {namedPct}%
                  </span>
                </div>
                <Progress
                  value={namedPct}
                  aria-label="Advance booking manifest completion"
                />
              </div>
              {onResizeCapacity ? (
                <div className="flex justify-end">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={onResizeCapacity}
                  >
                    Resize allocation
                  </Button>
                </div>
              ) : null}
            </div>
          </TabsContent>

          <TabsContent value="documents">
            {documentsSlot ?? (
              <div className="rounded-xl border border-dashed p-6 text-center text-xs text-muted-foreground">
                No documents generated yet. Export DOCX or Excel from the
                toolbar above.
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
