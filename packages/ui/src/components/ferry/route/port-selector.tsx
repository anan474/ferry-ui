"use client"

import * as React from "react"
import type { FerryDensity, Port } from "@ferry-ui/core/schemas"
import { ComboboxLabel as PrimitiveComboboxLabel } from "@ui-sdk/react/combobox"
import { cn } from "cn"
import { ArrowLeftRightIcon, AnchorIcon } from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@workspace/ui/components/combobox"

export interface PortSelectorProps {
  label: string
  ports: Port[]
  value: string | null
  onValueChange: (code: string | null) => void
  placeholder?: string
  emptyMessage?: string
  excludeCode?: string | null
  density?: FerryDensity
  disabled?: boolean
  className?: string
}

export function PortSelector({
  label,
  ports,
  value,
  onValueChange,
  placeholder = "Search port or UN/LOCODE...",
  emptyMessage = "No matching ports.",
  excludeCode,
  density = "default",
  disabled = false,
  className,
}: PortSelectorProps) {
  const items = React.useMemo(
    () =>
      ports.map((port) => ({
        value: port.code,
        label: `${port.name} (${port.code})`,
        disabled: excludeCode === port.code,
      })),
    [ports, excludeCode]
  )

  return (
    <div
      data-slot="port-selector"
      data-density={density}
      className={cn("flex min-w-0 flex-1 flex-col gap-1.5", className)}
    >
      <Combobox
        items={items}
        value={value}
        onValueChange={(nextValue) =>
          onValueChange(typeof nextValue === "string" ? nextValue : null)
        }
        disabled={disabled}
      >
        <PrimitiveComboboxLabel className="text-xs font-medium text-muted-foreground">
          {label}
        </PrimitiveComboboxLabel>
        <ComboboxInput
          placeholder={placeholder}
          showClear={Boolean(value)}
          className="h-(--ferry-control-h) w-full"
        />
        <ComboboxContent>
          <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
          <ComboboxList>
            {ports.map((port) => {
              const isExcluded = excludeCode === port.code
              return (
                <ComboboxItem
                  key={port.code}
                  value={port.code}
                  label={`${port.name} (${port.code})`}
                  disabled={isExcluded}
                >
                  <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate font-medium">{port.name}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {port.city}, {port.countryCode}
                        {port.terminal ? ` • ${port.terminal}` : ""}
                      </span>
                    </div>
                    <Badge variant="outline" className="font-mono text-[11px]">
                      {port.code}
                    </Badge>
                  </div>
                </ComboboxItem>
              )
            })}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}

export interface RouteSwapBarProps {
  ports: Port[]
  originCode: string | null
  destinationCode: string | null
  onOriginChange: (code: string | null) => void
  onDestinationChange: (code: string | null) => void
  onSwap?: () => void
  originLabel?: string
  destinationLabel?: string
  swapAriaLabel?: string
  density?: FerryDensity
  className?: string
}

export function RouteSwapBar({
  ports,
  originCode,
  destinationCode,
  onOriginChange,
  onDestinationChange,
  onSwap,
  originLabel = "Origin port",
  destinationLabel = "Destination port",
  swapAriaLabel = "Swap origin and destination ports",
  density = "default",
  className,
}: RouteSwapBarProps) {
  const handleSwap = () => {
    if (onSwap) {
      onSwap()
      return
    }
    const prevOrigin = originCode
    onOriginChange(destinationCode)
    onDestinationChange(prevOrigin)
  }

  return (
    <div
      data-slot="route-swap-bar"
      data-density={density}
      className={cn(
        "flex flex-col gap-(--ferry-gap) rounded-2xl border bg-card p-(--ferry-card-p) sm:flex-row sm:items-end",
        className
      )}
    >
      <PortSelector
        label={originLabel}
        ports={ports}
        value={originCode}
        onValueChange={onOriginChange}
        excludeCode={destinationCode}
        density={density}
      />
      <Button
        type="button"
        variant="outline"
        size={density === "touch" ? "icon-lg" : "icon"}
        aria-label={swapAriaLabel}
        onClick={handleSwap}
        className="self-center sm:mb-0.5 sm:self-end"
      >
        <ArrowLeftRightIcon />
      </Button>
      <PortSelector
        label={destinationLabel}
        ports={ports}
        value={destinationCode}
        onValueChange={onDestinationChange}
        excludeCode={originCode}
        density={density}
      />
      {originCode && destinationCode ? (
        <div className="hidden items-center gap-1.5 self-end pb-2 text-xs text-muted-foreground lg:flex">
          <AnchorIcon className="size-3.5" />
          <span className="font-mono">
            {originCode} → {destinationCode}
          </span>
        </div>
      ) : null}
    </div>
  )
}
