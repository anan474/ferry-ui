"use client"

import * as React from "react"
import type { FerryDensity, Money } from "@ferry-ui/core/schemas"
import { formatMoney } from "@ferry-ui/core/utils"
import { cn } from "cn"
import {
  ChevronDownIcon,
  ChevronUpIcon,
  IdCardIcon,
  TagIcon,
  XIcon,
} from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent } from "@workspace/ui/components/card"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group"

export interface VoucherOption {
  id: string
  code: string
  label: string
  requiresEmployeeId?: boolean
  discountPreview?: Money
}

export interface VoucherConcessionPanelProps {
  mode: "preset" | "code"
  onModeChange: (mode: "preset" | "code") => void
  presets: VoucherOption[]
  selectedVoucher: VoucherOption | null
  discountAmount?: Money
  employeeId?: string
  onEmployeeIdChange?: (id: string) => void
  onSelectPreset: (voucher: VoucherOption | null) => void
  onApplyCode: (code: string) => void
  onClear: () => void
  isLoading?: boolean
  error?: string | null
  defaultOpen?: boolean
  locale?: string
  density?: FerryDensity
  className?: string
}

export function VoucherConcessionPanel({
  mode,
  onModeChange,
  presets,
  selectedVoucher,
  discountAmount,
  employeeId = "",
  onEmployeeIdChange,
  onSelectPreset,
  onApplyCode,
  onClear,
  isLoading = false,
  error = null,
  defaultOpen = false,
  locale = "en-MY",
  density = "default",
  className,
}: VoucherConcessionPanelProps) {
  const [open, setOpen] = React.useState(defaultOpen)
  const [codeDraft, setCodeDraft] = React.useState("")
  const idPrefix = React.useId()

  const handleApplyCode = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = codeDraft.trim()
    if (!trimmed) return
    onApplyCode(trimmed)
  }

  return (
    <Card
      size={density === "compact" ? "sm" : "default"}
      data-slot="voucher-concession-panel"
      data-density={density}
      className={cn("overflow-hidden py-0", className)}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={cn(
          "flex w-full items-center gap-2 text-left transition-colors hover:bg-muted/50",
          density === "compact" ? "px-3 py-2" : "px-4 py-3"
        )}
      >
        <TagIcon className="size-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate text-sm font-medium">
          Discounts &amp; concessions
        </span>

        {selectedVoucher ? (
          <Badge variant="secondary" className="font-mono text-xs">
            {selectedVoucher.label}
            {discountAmount ? ` (-${formatMoney(discountAmount, locale)})` : ""}
          </Badge>
        ) : (
          <Badge variant="outline" className="text-xs text-muted-foreground">
            None
          </Badge>
        )}

        {open ? (
          <ChevronUpIcon className="size-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
        )}
      </button>

      {open ? (
        <CardContent
          className={cn(
            "flex flex-col gap-3 border-t",
            density === "compact" ? "p-3" : "p-4"
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ToggleGroup
              value={[mode]}
              onValueChange={(next) => {
                const selected = next[0]
                if (selected === "preset" || selected === "code") {
                  onModeChange(selected)
                }
              }}
              variant="outline"
              size="sm"
              aria-label="Concession mode"
            >
              <ToggleGroupItem value="preset">Authorized presets</ToggleGroupItem>
              <ToggleGroupItem value="code">Promo code</ToggleGroupItem>
            </ToggleGroup>

            {selectedVoucher ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onClear}
                className="text-destructive hover:text-destructive"
              >
                <XIcon className="size-3.5" />
                Clear
              </Button>
            ) : null}
          </div>

          {mode === "preset" ? (
            <Field>
              <FieldLabel htmlFor={`${idPrefix}-preset`}>
                Concession preset
              </FieldLabel>
              <Select
                value={selectedVoucher?.id ?? ""}
                onValueChange={(nextId) => {
                  const found = presets.find((p) => p.id === nextId) ?? null
                  onSelectPreset(found)
                }}
              >
                <SelectTrigger id={`${idPrefix}-preset`} className="w-full">
                  <SelectValue placeholder="Select authorized preset" />
                </SelectTrigger>
                <SelectContent>
                  {presets.map((preset) => (
                    <SelectItem key={preset.id} value={preset.id}>
                      <span className="flex items-center gap-2">
                        <span>{preset.label}</span>
                        {preset.requiresEmployeeId ? (
                          <Badge variant="outline" className="text-[10px]">
                            Staff ID
                          </Badge>
                        ) : null}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          ) : (
            <form onSubmit={handleApplyCode} className="flex items-end gap-2">
              <Field className="flex-1">
                <FieldLabel htmlFor={`${idPrefix}-code`}>
                  Voucher or promo code
                </FieldLabel>
                <Input
                  id={`${idPrefix}-code`}
                  value={codeDraft}
                  onChange={(e) => setCodeDraft(e.target.value.toUpperCase())}
                  placeholder="Enter promo code"
                  className="font-mono uppercase"
                  autoComplete="off"
                />
              </Field>
              <Button
                type="submit"
                disabled={isLoading || codeDraft.trim().length === 0}
              >
                {isLoading ? "Checking…" : "Apply"}
              </Button>
            </form>
          )}

          {selectedVoucher?.requiresEmployeeId ? (
            <Field>
              <FieldLabel
                htmlFor={`${idPrefix}-staff`}
                className="flex items-center gap-1.5"
              >
                <IdCardIcon className="size-3.5 text-muted-foreground" />
                Staff / employee ID
              </FieldLabel>
              <Input
                id={`${idPrefix}-staff`}
                value={employeeId}
                onChange={(e) => onEmployeeIdChange?.(e.target.value)}
                placeholder="Required for staff concession"
                className="font-mono"
              />
            </Field>
          ) : null}

          {error ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {error}
            </p>
          ) : null}
        </CardContent>
      ) : null}
    </Card>
  )
}
