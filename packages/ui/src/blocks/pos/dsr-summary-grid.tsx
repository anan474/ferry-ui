"use client"

import * as React from "react"
import type {
  CashierShiftSummary,
  FerryDensity,
  PassengerCategory,
  PaymentTender,
} from "@ferry-ui/core/schemas"
import { formatMoney, formatPortDateTime } from "@ferry-ui/core/utils"
import { cn } from "cn"
import {
  DownloadIcon,
  LockIcon,
  PrinterIcon,
} from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Separator } from "@workspace/ui/components/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"

const TENDER_LABELS: Record<PaymentTender, string> = {
  cash: "Cash",
  card: "Card",
  qr: "QR",
  agent_deposit: "Agent Deposit",
  gateway: "Gateway",
}

const CATEGORY_LABELS: Record<PassengerCategory, string> = {
  adult: "Adult",
  child: "Child",
  infant: "Infant",
  foc: "FOC",
  senior: "Senior",
}

export interface DsrSummaryGridProps {
  shift: CashierShiftSummary
  onPrint?: () => void
  onExportCsv?: () => void
  onCloseShift?: (shiftId: string) => void
  locale?: string
  density?: FerryDensity
  className?: string
}

export function DsrSummaryGrid({
  shift,
  onPrint,
  onExportCsv,
  onCloseShift,
  locale = "en-SG",
  density = "compact",
  className,
}: DsrSummaryGridProps) {
  const [closeOpen, setCloseOpen] = React.useState(false)

  const cashPairs = (shift.expectedCash ?? []).map((expected) => {
    const counted = shift.countedCash?.find(
      (c) => c.currency === expected.currency
    )
    const variance = counted
      ? Math.round((counted.amount - expected.amount) * 100) / 100
      : null
    return { expected, counted, variance }
  })

  return (
    <Card
      size={density === "compact" ? "sm" : "default"}
      data-slot="dsr-summary-grid"
      data-density={density}
      className={cn(className)}
    >
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          <span>DSR & Cashier Shift</span>
          <Badge variant="outline" className="font-mono">
            {shift.shiftId}
          </Badge>
          <Badge
            className={
              shift.status === "open"
                ? "bg-(--status-boarding-subtle) text-(--status-boarding-subtle-foreground)"
                : "bg-(--status-departed-subtle) text-(--status-departed-subtle-foreground)"
            }
          >
            {shift.status === "open" ? "Open" : "Closed"}
          </Badge>
        </CardTitle>
        <CardDescription>
          {shift.terminalCode} • {shift.cashierName} • Opened{" "}
          {formatPortDateTime(shift.openedAt, shift.timezone)}
          {shift.closedAt
            ? ` • Closed ${formatPortDateTime(shift.closedAt, shift.timezone)}`
            : ""}
        </CardDescription>
        <CardAction className="flex flex-wrap items-center gap-1.5">
          {onPrint ? (
            <Button type="button" variant="outline" size="sm" onClick={onPrint}>
              <PrinterIcon data-icon="inline-start" />
              Print
            </Button>
          ) : null}
          {onExportCsv ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onExportCsv}
            >
              <DownloadIcon data-icon="inline-start" />
              CSV
            </Button>
          ) : null}
          {shift.status === "open" && onCloseShift ? (
            <Button
              type="button"
              size="sm"
              onClick={() => setCloseOpen(true)}
            >
              <LockIcon data-icon="inline-start" />
              Close shift
            </Button>
          ) : null}
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {/* Multi-currency KPI strip */}
        <div className="flex flex-col gap-3">
          {shift.currencies.map((cur) => (
            <div
              key={cur.currency}
              className="flex flex-col gap-2 rounded-xl border bg-muted/30 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary" className="font-mono">
                  {cur.currency}
                </Badge>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {cur.paxCount} passengers
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="flex flex-col">
                  <span className="text-[11px] text-muted-foreground uppercase">
                    Gross
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums">
                    {formatMoney(cur.gross, locale)}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[11px] text-muted-foreground uppercase">
                    Taxes
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums">
                    {formatMoney(cur.tax, locale)}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[11px] text-muted-foreground uppercase">
                    Refunds
                  </span>
                  <span className="font-mono text-sm font-semibold text-(--status-cancelled-subtle-foreground) tabular-nums">
                    {formatMoney(cur.refunds, locale)}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[11px] text-muted-foreground uppercase">
                    Net Sales
                  </span>
                  <span className="font-mono text-sm font-bold tabular-nums">
                    {formatMoney(cur.net, locale)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {Object.entries(cur.tenderTotals).map(([tender, money]) =>
                  money ? (
                    <Badge
                      key={tender}
                      variant="outline"
                      className="font-mono text-[11px] tabular-nums"
                    >
                      {TENDER_LABELS[tender as PaymentTender]}:{" "}
                      {formatMoney(money, locale)}
                    </Badge>
                  ) : null
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Cash drawer variance */}
        {cashPairs.length > 0 ? (
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground uppercase">
              Cash drawer variance
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {cashPairs.map(({ expected, counted, variance }) => {
                const statusClass =
                  variance === null
                    ? "bg-muted text-muted-foreground"
                    : variance === 0
                      ? "bg-(--status-boarding-subtle) text-(--status-boarding-subtle-foreground)"
                      : variance > 0
                        ? "bg-(--status-final-call-subtle) text-(--status-final-call-subtle-foreground)"
                        : "bg-(--status-cancelled-subtle) text-(--status-cancelled-subtle-foreground)"

                return (
                  <div
                    key={expected.currency}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs",
                      statusClass
                    )}
                  >
                    <div className="flex flex-col">
                      <span className="font-mono font-semibold">
                        {expected.currency} Expected{" "}
                        {formatMoney(expected, locale)}
                      </span>
                      <span className="font-mono opacity-90 tabular-nums">
                        Counted:{" "}
                        {counted ? formatMoney(counted, locale) : "Pending"}
                      </span>
                    </div>
                    <span className="font-mono font-bold tabular-nums">
                      {variance === null
                        ? "—"
                        : variance === 0
                          ? "BALANCED"
                          : `${variance > 0 ? "+" : ""}${formatMoney(
                              { amount: variance, currency: expected.currency },
                              locale
                            )}`}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        ) : null}

        <Separator />

        {/* Category breakdown table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Pax</TableHead>
                <TableHead className="text-right">Gross</TableHead>
                <TableHead className="text-right">Tax</TableHead>
                <TableHead className="text-right">Refunds</TableHead>
                <TableHead className="text-right">Net</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shift.categoryRows.map((row) => (
                <TableRow key={row.category}>
                  <TableCell className="font-medium">
                    {CATEGORY_LABELS[row.category]}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {row.count}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {formatMoney(row.gross, locale)}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {formatMoney(row.tax, locale)}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {formatMoney(row.refunds, locale)}
                  </TableCell>
                  <TableCell className="text-right font-mono font-semibold tabular-nums">
                    {formatMoney(row.net, locale)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      {onCloseShift ? (
        <Dialog open={closeOpen} onOpenChange={setCloseOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Close cashier shift?</DialogTitle>
              <DialogDescription>
                Locking shift {shift.shiftId} prevents further counter sales
                under this drawer and finalises the DSR snapshot.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCloseOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                data-agent-confirm="true"
                onClick={() => {
                  onCloseShift(shift.shiftId)
                  setCloseOpen(false)
                }}
              >
                Confirm close shift
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}
    </Card>
  )
}
