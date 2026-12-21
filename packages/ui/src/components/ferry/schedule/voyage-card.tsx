"use client"

import type { FerryDensity, Voyage } from "@ferry-ui/core/schemas"
import { formatMoney, formatPortTime } from "@ferry-ui/core/utils"
import { cn } from "cn"
import { ArrowRightIcon, ClockIcon, ShipIcon } from "lucide-react"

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
import { Progress } from "@workspace/ui/components/progress"
import { Separator } from "@workspace/ui/components/separator"
import { VoyageStatusBadge } from "./voyage-status-badge"

export interface VoyageCardProps {
  voyage: Voyage
  selected?: boolean
  density?: FerryDensity
  locale?: string
  selectLabel?: string
  selectedLabel?: string
  onSelect?: (voyage: Voyage) => void
  className?: string
}

export function VoyageCard({
  voyage,
  selected = false,
  density = "default",
  locale = "en-SG",
  selectLabel,
  selectedLabel,
  onSelect,
  className,
}: VoyageCardProps) {
  const departLocal = formatPortTime(
    voyage.departureTime,
    voyage.origin.timezone
  )
  const arriveLocal = formatPortTime(
    voyage.arrivalTime,
    voyage.destination.timezone
  )

  const totalAvailable = voyage.cabins.reduce(
    (sum, cabin) => sum + cabin.available,
    0
  )
  const totalCapacity = voyage.cabins.reduce(
    (sum, cabin) => sum + cabin.capacity,
    0
  )
  const occupancyPercent =
    totalCapacity > 0
      ? Math.round(((totalCapacity - totalAvailable) / totalCapacity) * 100)
      : 0

  const lowestCabin = voyage.cabins.reduce(
    (lowest, current) =>
      current.fare.amount < lowest.fare.amount ? current : lowest,
    voyage.cabins[0]!
  )

  const isUnavailable =
    voyage.status === "cancelled" ||
    voyage.status === "departed" ||
    totalAvailable === 0

  const buttonText = selected
    ? (selectedLabel ?? `Selected ${voyage.voyageNumber}`)
    : (selectLabel ?? `Select ${voyage.voyageNumber}`)

  return (
    <Card
      size={density === "compact" ? "sm" : "default"}
      data-slot="voyage-card"
      data-density={density}
      data-selected={selected ? "" : undefined}
      className={cn(
        "transition-shadow data-[selected]:ring-2 data-[selected]:ring-primary",
        className
      )}
    >
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="flex items-center gap-2 font-mono">
            <ShipIcon className="size-4 text-muted-foreground" />
            <span>{voyage.voyageNumber}</span>
          </CardTitle>
          {voyage.gate ? (
            <Badge variant="outline" className="font-mono">
              {voyage.gate}
            </Badge>
          ) : null}
          {voyage.assignedSeating ? (
            <Badge variant="secondary">Assigned Seats</Badge>
          ) : null}
        </div>
        <CardDescription>
          {voyage.operatorName} • {voyage.vesselName}
        </CardDescription>
        <CardAction>
          <VoyageStatusBadge
            status={voyage.status}
            delayMinutes={voyage.delayMinutes}
            emphasis={density === "touch" ? "solid" : "subtle"}
          />
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-(--ferry-gap)">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="flex flex-col">
            <span className="text-xl font-semibold tabular-nums">
              {departLocal}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {voyage.origin.name} ({voyage.origin.code})
            </span>
          </div>

          <div className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <ClockIcon className="size-3.5" />
              <span className="tabular-nums">{voyage.durationMinutes}m</span>
            </div>
            <ArrowRightIcon className="size-4" />
          </div>

          <div className="flex flex-col text-right">
            <span className="text-xl font-semibold tabular-nums">
              {arriveLocal}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {voyage.destination.name} ({voyage.destination.code})
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Cabin quota</span>
            <span className="tabular-nums">
              {totalAvailable} / {totalCapacity} seats left
            </span>
          </div>
          <Progress
            value={occupancyPercent}
            aria-label={`Cabin occupancy for ${voyage.voyageNumber}`}
          />
        </div>

        {density !== "compact" ? (
          <div className="flex flex-wrap gap-1.5">
            {voyage.cabins.map((cabin) => (
              <Badge
                key={cabin.id}
                variant="outline"
                className="font-normal tabular-nums"
              >
                {cabin.name}: {cabin.available} •{" "}
                {formatMoney(cabin.fare, locale)}
              </Badge>
            ))}
          </div>
        ) : null}
      </CardContent>

      <Separator />

      <CardFooter className="justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground">From</span>
          <span className="text-base font-semibold tabular-nums">
            {formatMoney(lowestCabin.fare, locale)}
          </span>
        </div>

        {onSelect ? (
          <Button
            type="button"
            variant={selected ? "secondary" : "default"}
            size={
              density === "touch"
                ? "lg"
                : density === "compact"
                  ? "sm"
                  : "default"
            }
            disabled={isUnavailable}
            onClick={() => onSelect(voyage)}
          >
            {buttonText}
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  )
}
