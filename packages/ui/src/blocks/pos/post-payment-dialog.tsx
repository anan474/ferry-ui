"use client"

import * as React from "react"
import type { Money } from "@ferry-ui/core/schemas"
import { formatMoney } from "@ferry-ui/core/utils"
import { cn } from "cn"
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  PrinterIcon,
  ReceiptTextIcon,
} from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"

export interface PostPaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  referenceCode: string
  totalAmount: Money
  ticketCount: number
  onPrintBoardingPasses: () => void
  onPrintReceipt: () => void
  onNextCustomer: () => void
  extraActions?: React.ReactNode
  locale?: string
  className?: string
}

export function PostPaymentDialog({
  open,
  onOpenChange,
  referenceCode,
  totalAmount,
  ticketCount,
  onPrintBoardingPasses,
  onPrintReceipt,
  onNextCustomer,
  extraActions,
  locale = "en-MY",
  className,
}: PostPaymentDialogProps) {
  React.useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return
      }

      if (event.key === "Escape") {
        event.preventDefault()
        onNextCustomer()
      } else if (event.key === "r" || event.key === "R") {
        event.preventDefault()
        onPrintReceipt()
      } else if (event.key === " " || event.key === "Enter") {
        event.preventDefault()
        onPrintBoardingPasses()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open, onNextCustomer, onPrintBoardingPasses, onPrintReceipt])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-slot="post-payment-dialog"
        className={cn("sm:max-w-md", className)}
      >
        <DialogHeader className="items-center text-center">
          <div className="mb-2 flex size-14 items-center justify-center rounded-full bg-(--scan-valid) text-(--scan-valid-foreground)">
            <CheckCircle2Icon className="size-8" />
          </div>
          <DialogTitle className="text-xl">
            Payment completed &amp; tickets issued
          </DialogTitle>
          <DialogDescription>
            Transaction ref:{" "}
            <span className="font-mono font-semibold text-foreground">
              {referenceCode}
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="my-2 flex flex-col items-center gap-1 rounded-xl border bg-muted/40 px-4 py-3 text-center">
          <span className="font-mono text-2xl font-bold tabular-nums">
            {formatMoney(totalAmount, locale)}
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            {ticketCount} boarding {ticketCount === 1 ? "pass" : "passes"} ready
            to print
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <Button
            type="button"
            size="lg"
            onClick={onPrintBoardingPasses}
            className="w-full justify-center"
          >
            <PrinterIcon className="size-4" />
            Print thermal boarding passes [Space / Enter]
          </Button>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onPrintReceipt}
            className="w-full justify-center"
          >
            <ReceiptTextIcon className="size-4" />
            Print tax receipt [R]
          </Button>

          {extraActions}

          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={onNextCustomer}
            className="w-full justify-center"
          >
            <ArrowRightIcon className="size-4" />
            Next customer / new sale [Esc]
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
