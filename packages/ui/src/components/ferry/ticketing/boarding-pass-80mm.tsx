"use client"

import * as React from "react"
import type { BoardingPass } from "@ferry-ui/core/schemas"
import { formatPortTime } from "@ferry-ui/core/utils"
import { cn } from "cn"
import { PrinterIcon } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

function buildQrMatrix(payload: string, size = 21): boolean[] {
  let hash = 2166136261
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  const cells: boolean[] = new Array(size * size).fill(false)
  const isFinder = (r: number, c: number) => {
    const inTopLeft = r < 7 && c < 7
    const inTopRight = r < 7 && c >= size - 7
    const inBottomLeft = r >= size - 7 && c < 7
    if (!inTopLeft && !inTopRight && !inBottomLeft) return null

    const lr = r >= size - 7 ? r - (size - 7) : r
    const lc = c >= size - 7 ? c - (size - 7) : c
    const onOuter = lr === 0 || lr === 6 || lc === 0 || lc === 6
    const inCenter = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4
    return onOuter || inCenter
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const finder = isFinder(r, c)
      if (finder !== null) {
        cells[r * size + c] = finder
        continue
      }
      hash ^= (r * 31 + c * 17) & 0xff
      hash = Math.imul(hash, 16777619)
      cells[r * size + c] = (hash & 1) === 1
    }
  }
  return cells
}

export interface BoardingPass80mmProps {
  pass: BoardingPass
  showPrintButton?: boolean
  printButtonLabel?: string
  onPrint?: () => void
  className?: string
}

export function BoardingPass80mm({
  pass,
  showPrintButton = true,
  printButtonLabel = "Print 80mm ticket",
  onPrint,
  className,
}: BoardingPass80mmProps) {
  const qrSize = 21
  const qrCells = React.useMemo(
    () => buildQrMatrix(pass.qrPayload, qrSize),
    [pass.qrPayload]
  )

  const departureLocal = formatPortTime(
    pass.voyage.departureTime,
    pass.voyage.origin.timezone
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
      data-slot="boarding-pass-80mm-wrapper"
      className={cn("flex flex-col items-start gap-3", className)}
    >
      <article
        aria-label={`Boarding pass ${pass.ticketNumber}`}
        className="ferry-ticket-80mm flex flex-col gap-2.5 rounded-xl border border-dashed border-foreground/40 p-4 text-xs leading-snug shadow-sm"
      >
        <div className="flex flex-col items-center gap-0.5 border-b border-dashed border-black/60 pb-2 text-center">
          <span className="text-sm font-bold tracking-wide uppercase">
            {pass.voyage.operatorName}
          </span>
          <span className="text-[11px] uppercase">
            BOARDING PASS • {pass.ticketTypeLabel}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 border-b border-dashed border-black/60 pb-2">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase">From</span>
            <span className="text-base font-bold">
              {pass.voyage.origin.code}
            </span>
            <span className="text-[10px]">{pass.voyage.origin.name}</span>
          </div>
          <span className="text-sm font-bold">→</span>
          <div className="flex flex-col text-right">
            <span className="text-[10px] uppercase">To</span>
            <span className="text-base font-bold">
              {pass.voyage.destination.code}
            </span>
            <span className="text-[10px]">{pass.voyage.destination.name}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 border-b border-dashed border-black/60 pb-2">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase">Voyage</span>
            <span className="font-bold">{pass.voyage.voyageNumber}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase">Depart</span>
            <span className="font-bold tabular-nums">{departureLocal}</span>
          </div>
          <div className="flex flex-col text-right">
            <span className="text-[10px] uppercase">Gate</span>
            <span className="font-bold">{pass.voyage.gate ?? "TBA"}</span>
          </div>
        </div>

        <div className="flex flex-col gap-1 border-b border-dashed border-black/60 pb-2">
          <div className="flex justify-between gap-2">
            <span className="text-[10px] uppercase">Passenger</span>
            <span className="font-bold">{pass.passengerName}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[10px] uppercase">Passport</span>
            <span>{pass.documentNumberMasked}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[10px] uppercase">Cabin / Seat</span>
            <span className="font-bold">
              {pass.cabinClass} / {pass.seatNumber ?? "OPEN"}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5 py-1">
          <svg
            role="img"
            aria-label={`Boarding QR payload ${pass.ticketNumber}`}
            viewBox={`0 0 ${qrSize} ${qrSize}`}
            className="size-28 shrink-0"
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
            {pass.ticketNumber}
          </span>
          <span className="text-[10px]">
            REF {pass.bookingReference}
            {pass.counterCode ? ` • ${pass.counterCode}` : ""}
          </span>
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
