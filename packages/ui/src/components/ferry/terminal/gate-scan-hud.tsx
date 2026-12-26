"use client"

import * as React from "react"
import type { GateScanResult, GateScanVerdict } from "@ferry-ui/core/schemas"
import { cn } from "cn"
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  OctagonXIcon,
  ShieldAlertIcon,
} from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"

const VERDICT_BANNER_CLASSES: Record<GateScanVerdict, string> = {
  valid: "bg-(--scan-valid) text-(--scan-valid-foreground)",
  duplicate: "bg-(--scan-duplicate) text-(--scan-duplicate-foreground)",
  wrong_sailing: "bg-(--scan-invalid) text-(--scan-invalid-foreground)",
  expired: "bg-(--scan-invalid) text-(--scan-invalid-foreground)",
  invalid: "bg-(--scan-invalid) text-(--scan-invalid-foreground)",
}

function VerdictIcon({ verdict }: { verdict: GateScanVerdict }) {
  if (verdict === "valid") return <CheckCircle2Icon className="size-7 shrink-0" />
  if (verdict === "duplicate")
    return <AlertTriangleIcon className="size-7 shrink-0" />
  return <OctagonXIcon className="size-7 shrink-0" />
}

export interface GateScanHudProps {
  result: GateScanResult
  queueCounts?: { pending: number; cleared: number; held: number }
  overrideReasonRequired?: boolean
  onSupervisorOverride?: (result: GateScanResult) => void
  onSupervisorOverrideWithReason?: (
    result: GateScanResult,
    reason: string
  ) => void
  onNextScan?: () => void
  className?: string
}

export function GateScanHud({
  result,
  queueCounts,
  overrideReasonRequired = false,
  onSupervisorOverride,
  onSupervisorOverrideWithReason,
  onNextScan,
  className,
}: GateScanHudProps) {
  const [overrideReason, setOverrideReason] = React.useState("")
  const canSubmitOverride =
    !overrideReasonRequired || overrideReason.trim().length > 0
  return (
    <Card
      data-slot="gate-scan-hud"
      data-verdict={result.verdict}
      className={cn("overflow-hidden pt-0", className)}
    >
      <div
        role="status"
        aria-live="assertive"
        className={cn(
          "flex items-center gap-3 px-5 py-4",
          VERDICT_BANNER_CLASSES[result.verdict]
        )}
      >
        <VerdictIcon verdict={result.verdict} />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-lg font-bold tracking-wide uppercase">
            {result.headline}
          </span>
          <span className="text-sm opacity-95">{result.detail}</span>
        </div>
      </div>

      <CardHeader>
        <CardTitle className="truncate">
          {result.passengerName ?? "Unidentified Ticket"}
        </CardTitle>
        <CardDescription className="font-mono">
          {result.gateLabel} • Scanned {result.scannedAt}
        </CardDescription>
        {result.voyageNumber ? (
          <CardAction>
            <Badge variant="outline" className="font-mono">
              {result.voyageNumber}
            </Badge>
          </CardAction>
        ) : null}
      </CardHeader>

      <CardContent className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
        {result.ticketNumber ? (
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-muted-foreground">Ticket No.</span>
            <span className="font-mono font-medium">{result.ticketNumber}</span>
          </div>
        ) : null}
        {result.cabinClass ? (
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-muted-foreground">Cabin / Seat</span>
            <span className="font-medium">
              {result.cabinClass} ({result.seatNumber ?? "OPEN"})
            </span>
          </div>
        ) : null}
        {result.previousScanAt ? (
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-muted-foreground">Previous scan</span>
            <span className="font-mono font-medium">
              {result.previousScanAt}
            </span>
          </div>
        ) : null}
      </CardContent>

      {queueCounts ? (
        <div className="mx-6 mb-3 flex flex-wrap items-center gap-2 border-t pt-3 text-xs">
          <Badge variant="outline" className="font-mono">
            Pending: {queueCounts.pending}
          </Badge>
          <Badge variant="secondary" className="font-mono">
            Cleared: {queueCounts.cleared}
          </Badge>
          {queueCounts.held > 0 ? (
            <Badge variant="destructive" className="font-mono">
              Held: {queueCounts.held}
            </Badge>
          ) : (
            <Badge variant="outline" className="font-mono">
              Held: 0
            </Badge>
          )}
        </div>
      ) : null}

      {result.canOverride || onNextScan ? (
        <CardFooter className="flex-wrap justify-end gap-2">
          {result.canOverride &&
          overrideReasonRequired &&
          onSupervisorOverrideWithReason ? (
            <input
              type="text"
              aria-label="Supervisor override reason"
              placeholder="Mandatory override reason..."
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              className="h-9 min-w-52 flex-1 rounded-md border bg-background px-3 text-xs"
            />
          ) : null}
          {result.canOverride &&
          (onSupervisorOverride || onSupervisorOverrideWithReason) ? (
            <Button
              type="button"
              variant="destructive"
              disabled={!canSubmitOverride}
              data-agent-confirm={`Manually override terminal gate block for ticket ${result.ticketNumber ?? "unknown"}`}
              onClick={() => {
                if (onSupervisorOverrideWithReason) {
                  onSupervisorOverrideWithReason(result, overrideReason.trim())
                  setOverrideReason("")
                } else {
                  onSupervisorOverride?.(result)
                }
              }}
            >
              <ShieldAlertIcon data-icon="inline-start" />
              Override gate hold
            </Button>
          ) : null}
          {onNextScan ? (
            <Button type="button" variant="outline" onClick={onNextScan}>
              Ready for next scan
            </Button>
          ) : null}
        </CardFooter>
      ) : null}
    </Card>
  )
}
