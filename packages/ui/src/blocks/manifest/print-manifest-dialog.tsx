"use client"

import type { Voyage } from "@ferry-ui/core/schemas"
import { PrinterIcon } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { TripSelectorBar } from "../../components/ferry/schedule/trip-selector-bar"

export interface PrintManifestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  date: string
  onDateChange: (date: string) => void
  voyages: Voyage[]
  selectedVoyageId: string
  onVoyageChange: (voyageId: string) => void
  onPrintPreBoarded?: (voyageId: string) => void
  onPrintPreBoardedAll?: (voyageId: string) => void
  onPrintBoarded?: (voyageId: string) => void
}

export function PrintManifestDialog({
  open,
  onOpenChange,
  date,
  onDateChange,
  voyages,
  selectedVoyageId,
  onVoyageChange,
  onPrintPreBoarded,
  onPrintPreBoardedAll,
  onPrintBoarded,
}: PrintManifestDialogProps) {
  const hasVoyage = Boolean(selectedVoyageId.trim())

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PrinterIcon className="size-4 text-primary" />
            Print Out Manifest
          </DialogTitle>
          <DialogDescription>
            Select a sailing date and voyage to print pre-boarded or boarded
            IMO passenger manifests.
          </DialogDescription>
        </DialogHeader>

        <TripSelectorBar
          date={date}
          onDateChange={onDateChange}
          voyages={voyages}
          selectedVoyageId={selectedVoyageId}
          onVoyageChange={onVoyageChange}
        />

        <DialogFooter className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={!hasVoyage}
            onClick={() => onPrintPreBoarded?.(selectedVoyageId)}
          >
            <PrinterIcon data-icon="inline-start" />
            Pre-Boarded
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={!hasVoyage}
            onClick={() => onPrintPreBoardedAll?.(selectedVoyageId)}
          >
            <PrinterIcon data-icon="inline-start" />
            Pre-Boarded (All)
          </Button>
          <Button
            type="button"
            disabled={!hasVoyage}
            onClick={() => onPrintBoarded?.(selectedVoyageId)}
          >
            <PrinterIcon data-icon="inline-start" />
            Boarded Manifest
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
