"use client"

import * as React from "react"
import type { FerryDensity, Voyage } from "@ferry-ui/core/schemas"
import { formatPortTime } from "@ferry-ui/core/utils"
import { cn } from "cn"
import { AlertTriangleIcon, RefreshCwIcon, ScaleIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"

export interface TripSelectorBarLabels {
  dateLabel?: string
  voyageLabel?: string
  voyagePlaceholder?: string
  syncButton?: string
  reconcileButton?: string
  pastTripTitle?: string
  pastTripDescription?: string
}

export interface TripSelectorBarProps {
  date: string
  onDateChange: (date: string) => void
  voyages: Voyage[]
  selectedVoyageId: string
  onVoyageChange: (voyageId: string) => void
  showSync?: boolean
  onSync?: () => void
  syncing?: boolean
  showReconcile?: boolean
  onReconcile?: () => void
  reconciling?: boolean
  /** Displays a past-trip guard banner when the selected voyage has already departed */
  isPastTrip?: boolean
  density?: FerryDensity
  labels?: TripSelectorBarLabels
  className?: string
}

export function TripSelectorBar({
  date,
  onDateChange,
  voyages,
  selectedVoyageId,
  onVoyageChange,
  showSync = false,
  onSync,
  syncing = false,
  showReconcile = false,
  onReconcile,
  reconciling = false,
  isPastTrip = false,
  density = "default",
  labels,
  className,
}: TripSelectorBarProps) {
  const dateId = React.useId()
  const voyageId = React.useId()

  const selectedVoyage = React.useMemo(
    () => voyages.find((v) => v.id === selectedVoyageId) ?? null,
    [voyages, selectedVoyageId]
  )

  const totalAvailable = selectedVoyage
    ? selectedVoyage.cabins.reduce((sum, c) => sum + c.available, 0)
    : null

  return (
    <div
      data-slot="trip-selector-bar"
      data-density={density}
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
        <Field className="sm:col-span-5">
          <FieldLabel htmlFor={dateId}>
            {labels?.dateLabel ?? "Schedule date"}
          </FieldLabel>
          <div className="flex items-center gap-1.5">
            <Input
              id={dateId}
              type="date"
              value={date}
              onChange={(event) => onDateChange(event.target.value)}
              className="flex-1"
            />
            {showSync && onSync ? (
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={labels?.syncButton ?? "Sync terminal schedules"}
                title={labels?.syncButton ?? "Sync terminal schedules"}
                disabled={syncing}
                onClick={onSync}
              >
                <RefreshCwIcon
                  className={cn(syncing && "animate-spin")}
                />
              </Button>
            ) : null}
          </div>
        </Field>

        <Field className="sm:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <FieldLabel htmlFor={voyageId}>
              {labels?.voyageLabel ?? "Vessel voyage"}
            </FieldLabel>
            {selectedVoyage && totalAvailable !== null ? (
              <Badge variant="secondary" className="font-mono text-[11px]">
                {selectedVoyage.voyageNumber} • {totalAvailable} left
              </Badge>
            ) : null}
          </div>
          <div className="flex items-center gap-1.5">
            <Select
              value={selectedVoyageId}
              onValueChange={(nextValue) =>
                onVoyageChange(String(nextValue ?? ""))
              }
            >
              <SelectTrigger
                id={voyageId}
                aria-label={labels?.voyageLabel ?? "Vessel voyage"}
                className="flex-1"
              >
                <SelectValue
                  placeholder={labels?.voyagePlaceholder ?? "Select voyage"}
                />
              </SelectTrigger>
              <SelectContent>
                {voyages.map((voyage) => {
                  const seats = voyage.cabins.reduce(
                    (sum, c) => sum + c.available,
                    0
                  )
                  const dep = formatPortTime(
                    voyage.departureTime,
                    voyage.origin.timezone
                  )
                  return (
                    <SelectItem key={voyage.id} value={voyage.id}>
                      {dep} · {voyage.voyageNumber} ({voyage.origin.code} →{" "}
                      {voyage.destination.code}) · {voyage.vesselName} [{seats}{" "}
                      avail]
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
            {showReconcile && onReconcile ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={reconciling || !selectedVoyageId}
                onClick={onReconcile}
              >
                <ScaleIcon data-icon="inline-start" />
                {labels?.reconcileButton ?? "Reconcile"}
              </Button>
            ) : null}
          </div>
        </Field>
      </div>

      {isPastTrip ? (
        <Alert variant="destructive" data-slot="past-trip-guard">
          <AlertTriangleIcon />
          <AlertTitle>
            {labels?.pastTripTitle ?? "Past sailing selected"}
          </AlertTitle>
          <AlertDescription>
            {labels?.pastTripDescription ??
              "This voyage has already departed. New check-ins and modifications require supervisor authorization."}
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  )
}
