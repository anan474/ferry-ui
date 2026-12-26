"use client"

import * as React from "react"
import type { PaymentTender, ThermalReceipt } from "@ferry-ui/core/schemas"
import {
  buildQrMatrix,
  formatMoney,
  formatPortDateTime,
} from "@ferry-ui/core/utils"
import { cn } from "cn"
import { PrinterIcon } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

const TENDER_LABELS: Record<PaymentTender, string> = {
  cash: "CASH",
  card: "CARD",
  qr: "QR",
  agent_deposit: "AGENT DEP",
  gateway: "GATEWAY",
}

export interface ThermalReceipt80mmProps {
  receipt: ThermalReceipt
  locale?: string
  showPrintButton?: boolean
  printButtonLabel?: string
  onPrint?: () => void
  className?: string
}

export function ThermalReceipt80mm({
  receipt,
  locale = "en-SG",
  showPrintButton = true,
  printButtonLabel = "Print 80mm receipt",
  onPrint,
  className,
}: ThermalReceipt80mmProps) {
  const qrSize = 21
  const qrCells = React.useMemo(
    () =>
      receipt.eInvoiceQrPayload
        ? buildQrMatrix(receipt.eInvoiceQrPayload, qrSize)
        : null,
    [receipt.eInvoiceQrPayload]
  )

  const issuedLocal = formatPortDateTime(receipt.issuedAt, receipt.timezone)

  const handlePrint = () => {
    if (onPrint) {
      onPrint()
      return
    }
    window.print()
  }

  return (
    <div
      data-slot="thermal-receipt-80mm-wrapper"
      className={cn("flex flex-col items-start gap-3", className)}
    >
      <article
        aria-label={`Payment receipt ${receipt.receiptNo}`}
        className="ferry-ticket-80mm relative flex flex-col gap-2 rounded-xl border border-dashed border-foreground/40 p-4 text-xs leading-snug shadow-sm"
      >
        {receipt.watermark ? (
          <div
            data-slot="receipt-watermark"
            className="border border-black py-0.5 text-center text-[11px] font-bold tracking-[0.2em] uppercase"
          >
            *** {receipt.watermark} ***
          </div>
        ) : null}

        <div className="flex flex-col items-center gap-0.5 border-b border-dashed border-black/60 pb-2 text-center">
          <span className="text-sm font-bold tracking-wide uppercase">
            {receipt.operatorName}
          </span>
          {receipt.operatorTaxId ? (
            <span className="text-[10px]">{receipt.operatorTaxId}</span>
          ) : null}
          <span className="text-[10px] uppercase">{receipt.terminalName}</span>
          <span className="mt-0.5 text-[11px] font-bold uppercase">
            OFFICIAL PAYMENT RECEIPT
          </span>
        </div>

        <div className="flex flex-col gap-0.5 border-b border-dashed border-black/60 pb-2 text-[11px]">
          <div className="flex justify-between gap-2">
            <span>Receipt</span>
            <span className="font-bold">{receipt.receiptNo}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Order</span>
            <span>{receipt.orderNo}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Issued</span>
            <span className="tabular-nums">{issuedLocal}</span>
          </div>
          {receipt.cashierName ? (
            <div className="flex justify-between gap-2">
              <span>Cashier</span>
              <span>{receipt.cashierName}</span>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-1 border-b border-dashed border-black/60 pb-2">
          {receipt.lines.map((line) => (
            <div key={line.id} className="flex justify-between gap-2">
              <span className="min-w-0">
                {line.label}
                {line.quantity && line.quantity > 1
                  ? ` ×${line.quantity}`
                  : ""}
              </span>
              <span className="shrink-0 tabular-nums">
                {formatMoney(line.amount, locale)}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-0.5 border-b border-dashed border-black/60 pb-2 text-[11px]">
          <div className="flex justify-between gap-2">
            <span>Subtotal</span>
            <span className="tabular-nums">
              {formatMoney(receipt.subtotal, locale)}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Taxes & levies</span>
            <span className="tabular-nums">
              {formatMoney(receipt.taxTotal, locale)}
            </span>
          </div>
          {receipt.discountTotal ? (
            <div className="flex justify-between gap-2">
              <span>Discount</span>
              <span className="tabular-nums">
                {formatMoney(receipt.discountTotal, locale)}
              </span>
            </div>
          ) : null}
          <div className="mt-1 flex justify-between gap-2 text-sm font-bold">
            <span>TOTAL</span>
            <span className="tabular-nums">
              {formatMoney(receipt.total, locale)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-0.5 border-b border-dashed border-black/60 pb-2 text-[11px]">
          <span className="text-[10px] font-bold uppercase">Payments</span>
          {receipt.tenders.map((t) => (
            <div key={t.id} className="flex justify-between gap-2">
              <span>
                {TENDER_LABELS[t.tender]}
                {t.reference ? ` (${t.reference})` : ""}
              </span>
              <span className="tabular-nums">
                {formatMoney(t.amount, locale)}
              </span>
            </div>
          ))}
          {receipt.changeDue && receipt.changeDue.amount > 0 ? (
            <div className="flex justify-between gap-2 font-bold">
              <span>CHANGE</span>
              <span className="tabular-nums">
                {formatMoney(receipt.changeDue, locale)}
              </span>
            </div>
          ) : null}
        </div>

        {qrCells ? (
          <div className="flex flex-col items-center gap-1 pt-1">
            <svg
              role="img"
              aria-label={`E-invoice QR ${receipt.eInvoiceRef ?? receipt.receiptNo}`}
              viewBox={`0 0 ${qrSize} ${qrSize}`}
              className="size-24 shrink-0"
              shapeRendering="crispEdges"
            >
              <rect width={qrSize} height={qrSize} fill="#ffffff" />
              {qrCells.map((filled, idx) =>
                filled ? (
                  <rect
                    key={idx}
                    x={idx % qrSize}
                    y={Math.floor(idx / qrSize)}
                    width={1}
                    height={1}
                    fill="#000000"
                  />
                ) : null
              )}
            </svg>
            <span className="text-[10px] uppercase">
              E-Invoice {receipt.eInvoiceRef ?? "Verified"}
            </span>
          </div>
        ) : null}

        <div className="pt-1 text-center text-[10px]">
          Thank you for sailing with us.
        </div>
      </article>

      {showPrintButton ? (
        <Button type="button" variant="outline" size="sm" onClick={handlePrint}>
          <PrinterIcon data-icon="inline-start" />
          {printButtonLabel}
        </Button>
      ) : null}
    </div>
  )
}
