"use client"

import type { PassengerCategory } from "@ferry-ui/core/schemas"
import { cn } from "cn"

import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group"

export interface PassengerCategoryToggleProps {
  value: PassengerCategory
  onValueChange: (value: PassengerCategory) => void
  includeFoc?: boolean
  includeSenior?: boolean
  ariaLabel?: string
  className?: string
}

export function PassengerCategoryToggle({
  value,
  onValueChange,
  includeFoc = true,
  includeSenior = false,
  ariaLabel = "Passenger category",
  className,
}: PassengerCategoryToggleProps) {
  const options: Array<{ value: PassengerCategory; label: string }> = [
    { value: "adult", label: "Adult" },
    { value: "child", label: "Child" },
    { value: "infant", label: "Infant" },
    ...(includeFoc ? [{ value: "foc" as const, label: "FOC" }] : []),
    ...(includeSenior ? [{ value: "senior" as const, label: "Senior" }] : []),
  ]

  return (
    <ToggleGroup
      data-slot="passenger-category-toggle"
      aria-label={ariaLabel}
      variant="outline"
      size="sm"
      value={[value]}
      onValueChange={(next) => {
        const selected = next[0] as PassengerCategory | undefined
        if (selected) onValueChange(selected)
      }}
      className={cn("flex-wrap", className)}
    >
      {options.map((option) => (
        <ToggleGroupItem key={option.value} value={option.value}>
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
