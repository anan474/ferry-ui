"use client"

import * as React from "react"
import type { Money } from "@ferry-ui/core/schemas"
import { formatMoney } from "@ferry-ui/core/utils"
import { cn } from "cn"
import {
  CheckCircle2Icon,
  PrinterIcon,
  QrCodeIcon,
  RefreshCwIcon,
} from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"

export type GatewayPaymentStatus = "pending" | "paid" | "expired" | "failed"

const STATUS_LABELS: Record<GatewayPaymentStatus, string> = {
  pending: "Awaiting payment",
  paid: "Paid",
  expired: "Expired",
  failed: "Failed",
}

const STATUS_BADGE_CLASSES: Record<GatewayPaymentStatus, string> = {
  pending: "bg-(--status-delayed-subtle) text-(--status-delayed)",
  paid: "bg-(--scan-valid) text-(--scan-valid-foreground)",
  expired: "bg-(--scan-invalid) text-(--scan-invalid-foreground)",
  failed: "bg-(--scan-invalid) text-(--scan-invalid-foreground)",
}

export interface GatewayPaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  providerLabel?: string
  status: GatewayPaymentStatus
  referenceCode: string
  amount: Money
  expiresAtLabel?: string
  remainingLabel?: string
  qrSlot?: React.ReactNode
  isChecking?: boolean
  onPrintQrSlip?: () => void
  onRefreshStatus?: () => void
  onClose?: () => void
  locale?: string
  className?: string
}

export function GatewayPaymentDialog({
  open,
  onOpenChange,
  providerLabel = "Payment Gateway",
  status,
  referenceCode,
  amount,
  expiresAtLabel,
  remainingLabel,
  qrSlot,
  isChecking = false,
  onPrintQrSlip,
  onRefreshStatus,
  onClose,
  locale = "en-MY",
  className,
}: GatewayPaymentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-slot="gateway-payment-dialog"
        data-status={status}
        className={cn("sm:max-w-md", className)}
      >
        <DialogHeader>
          <div className="flex items-center justify-between gap-2 pr-6">
            <DialogTitle className="flex items-center gap-2">
              <QrCodeIcon className="size-5 text-muted-foreground" />
              <span>{providerLabel}</span>
            </DialogTitle>
            <Badge className={cn("font-semibold", STATUS_BADGE_CLASSES[status])}>
              {STATUS_LABELS[status]}
            </Badge>
          </div>
          <DialogDescription>
            Scan to complete payment for ref{" "}
            <span className="font-mono font-semibold text-foreground">
              {referenceCode}
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="ferry-ticket-80mm flex flex-col items-center gap-3 rounded-xl border bg-background p-4 text-center">
          <div className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
            Payment QR Slip
          </div>

          <div className="font-mono text-2xl font-bold tabular-nums">
            {formatMoney(amount, locale)}
          </div>

          {qrSlot ? (
            <div className="flex items-center justify-center rounded-lg border bg-white p-3">
              {qrSlot}
            </div>
          ) : null}

          {status === "paid" ? (
            <div className="flex items-center gap-1.5 text-sm font-semibold text-(--scan-valid)">
              <CheckCircle2Icon className="size-4" />
              Payment confirmed
            </div>
          ) : null}

          {expiresAtLabel ? (
            <p className="text-xs text-muted-foreground">
              Valid until{" "}
              <span className="font-mono font-medium text-foreground">
                {expiresAtLabel}
              </span>
            </p>
          ) : null}

          {status === "pending" && remainingLabel ? (
            <p className="font-mono text-xs font-semibold text-(--status-delayed)">
              Expires in {remainingLabel}
            </p>
          ) : null}
        </div>

        <DialogFooter className="flex-wrap gap-2 sm:justify-between">
          <div className="flex items-center gap-2">
            {onPrintQrSlip ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onPrintQrSlip}
              >
                <PrinterIcon className="size-4" />
                Print QR slip
              </Button>
            ) : null}
            {onRefreshStatus && status === "pending" ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isChecking}
                onClick={onRefreshStatus}
              >
                <RefreshCwIcon
                  className={cn("size-4", isChecking && "animate-spin")}
                />
                {isChecking ? "Checking…" : "Check status"}
              </Button>
            ) : null}
          </div>

          <Button
            type="button"
            variant={status === "paid" ? "default" : "ghost"}
            size="sm"
            onClick={() => (onClose ? onClose() : onOpenChange(false))}
          >
            {status === "paid" ? "Done" : "Close"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
