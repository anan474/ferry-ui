"use client"

import * as React from "react"
import type { BaggageTag } from "@ferry-ui/core/schemas"
import { buildQrMatrix, formatMoney } from "@ferry-ui/core/utils"
import { cn } from "cn"
import { PrinterIcon } from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"

export interface BaggageTagLabelProps {
  tag: BaggageTag
  paperWidth?: "80mm" | "58mm"
  locale?: string
  showPrintButton?: boolean
  printButtonLabel?: string
  onPrint?: () => void
  className?: string
}

export function BaggageTagLabel({
  tag,
  paperWidth = "80mm",
  locale = "en-SG",
  showPrintButton = true,
  printButtonLabel = "Print baggage tag",
  onPrint,
  className,
}: BaggageTagLabelProps) {
  const qrSize = 21
  const qrCells = React.useMemo(
    () => buildQrMatrix(tag.qrPayload, qrSize),
    [tag.qrPayload]
  )

  const handlePrint = () => {
    if (onPrint) {
      onPrint()
      return
    }
    window.print()
  }

  return (
    <div
      data-slot="baggage-tag-label-wrapper"
      className={cn("flex flex-col items-start gap-3", className)}
    >
      <article
        aria-label={`Baggage tag ${tag.tagNo}`}
        className={cn(
          paperWidth === "58mm" ? "ferry-ticket-58mm" : "ferry-ticket-80mm",
          "flex flex-col gap-2 rounded-xl border border-dashed border-foreground/40 p-3.5 text-xs leading-snug shadow-sm"
        )}
      >
        {/* Destination callout */}
        <div className="flex flex-col items-center gap-0.5 border-b-2 border-black pb-2 text-center">
          <span className="text-[10px] font-bold tracking-widest uppercase">
            DESTINATION
          </span>
          <span className="text-3xl font-black tracking-tight">
            {tag.destinationCode}
          </span>
          <span className="text-[11px] font-bold">
            {tag.originCode} → {tag.destinationCode} • {tag.voyageNumber}
          </span>
          <span className="text-[10px]">{tag.departureDate}</span>
        </div>

        {/* Piece & weight */}
        <div className="flex items-center justify-between gap-2 border-b border-dashed border-black/60 pb-2">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase">Piece</span>
            <span className="text-base font-bold">
              {tag.pieceIndex} of {tag.pieceTotal}
            </span>
          </div>
          <div className="flex flex-col text-right">
            <span className="text-[10px] uppercase">Weight</span>
            <span className="text-base font-bold tabular-nums">
              {tag.weightKg.toFixed(1)} kg
            </span>
          </div>
        </div>

        {tag.excessFee && tag.excessFee.amount > 0 ? (
          <div className="flex items-center justify-between border border-black px-2 py-1 text-[11px] font-bold">
            <span>EXCESS FEE</span>
            <span className="tabular-nums">
              {formatMoney(tag.excessFee, locale)}
            </span>
          </div>
        ) : null}

        {/* Passenger & manifest link */}
        <div className="flex flex-col gap-0.5 border-b border-dashed border-black/60 pb-2 text-[11px]">
          <div className="flex justify-between gap-2">
            <span>Passenger</span>
            <span className="truncate font-bold">{tag.passengerName}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Passport</span>
            <span>{tag.documentNumberMasked}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Manifest</span>
            <span className="font-bold">{tag.manifestEntryId}</span>
          </div>
        </div>

        {/* QR code */}
        <div className="flex flex-col items-center gap-1 py-0.5">
          <svg
            role="img"
            aria-label={`Baggage QR ${tag.tagNo}`}
            viewBox={`0 0 ${qrSize} ${qrSize}`}
            className={paperWidth === "58mm" ? "size-20 shrink-0" : "size-24 shrink-0"}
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
          <span className="text-[11px] font-bold tracking-wider">
            {tag.tagNo}
          </span>
        </div>

        {/* Tear-off passenger claim stub */}
        <div className="flex flex-col gap-0.5 border-t border-dashed border-black pt-2 text-[10px]">
          <div className="flex items-center justify-between">
            <span className="font-bold uppercase">Passenger Claim Stub</span>
            <Badge
              variant="outline"
              className="border-black px-1.5 py-0 text-[9px] text-black"
            >
              {paperWidth}
            </Badge>
          </div>
          <div className="flex justify-between gap-2">
            <span>{tag.tagNo}</span>
            <span className="font-bold">
              {tag.destinationCode} ({tag.pieceIndex}/{tag.pieceTotal})
            </span>
          </div>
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
