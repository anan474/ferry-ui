"use client"

import * as React from "react"
import type { FerryDensity, MrzParseResult } from "@ferry-ui/core/schemas"
import { parseMrzTD3 } from "@ferry-ui/core/utils"
import { cn } from "cn"
import { CheckCircle2Icon, ScanLineIcon, XIcon } from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Textarea } from "@workspace/ui/components/textarea"
import { PassportExpiryAlert } from "./passport-expiry-alert"

export interface PassportMrzInputProps {
  value: string
  onValueChange: (value: string) => void
  onParsed?: (result: MrzParseResult) => void
  /** ISO date or timestamp of the sailing, used to check the 6-month passport validity rule */
  travelDate?: string
  minValidityMonths?: number
  overrideGranted?: boolean
  onSupervisorOverride?: () => void
  label?: string
  description?: string
  placeholder?: string
  density?: FerryDensity
  className?: string
}

export function PassportMrzInput({
  value,
  onValueChange,
  onParsed,
  travelDate,
  minValidityMonths,
  overrideGranted = false,
  onSupervisorOverride,
  label = "Passport MRZ swipe",
  description = "Swipe passport reader or paste 2-line ICAO TD3 MRZ (88 chars).",
  placeholder = "P<IDNPRATAMA<<NADIA<PUTRI<<<<<<<<<<<<<<<<<<<\nC8429104<7IDN9406152F3008205<<<<<<<<<<<<<<00",
  density = "default",
  className,
}: PassportMrzInputProps) {
  const inputId = React.useId()
  const trimmed = value.trim()

  const parsed = React.useMemo(
    () => (trimmed ? parseMrzTD3(trimmed) : null),
    [trimmed]
  )

  React.useEffect(() => {
    if (parsed && onParsed) {
      onParsed(parsed)
    }
  }, [parsed, onParsed])

  const hasError = Boolean(parsed && !parsed.valid)

  return (
    <div
      data-slot="passport-mrz-input"
      data-density={density}
      className={cn("flex flex-col gap-(--ferry-gap)", className)}
    >
      <FieldGroup className="gap-3">
        <Field data-invalid={hasError ? "true" : undefined}>
          <div className="flex items-center justify-between gap-2">
            <FieldLabel htmlFor={inputId} className="items-center">
              <ScanLineIcon className="size-4 text-muted-foreground" />
              <span>{label}</span>
            </FieldLabel>
            <div className="flex items-center gap-1.5">
              {parsed?.valid ? (
                <Badge
                  variant="ghost"
                  className="bg-(--status-boarding-subtle) text-(--status-boarding-subtle-foreground)"
                >
                  <CheckCircle2Icon />
                  ICAO TD3 Valid
                </Badge>
              ) : null}
              {trimmed ? (
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  aria-label="Clear MRZ input"
                  onClick={() => onValueChange("")}
                >
                  <XIcon data-icon="inline-start" />
                  Clear
                </Button>
              ) : null}
            </div>
          </div>

          <Textarea
            id={inputId}
            rows={2}
            value={value}
            onValueChange={(nextValue) => onValueChange(nextValue)}
            aria-invalid={hasError || undefined}
            placeholder={placeholder}
            spellCheck={false}
            autoComplete="off"
            className="font-mono text-xs tracking-wider uppercase"
          />
          <FieldDescription>{description}</FieldDescription>
          {hasError ? (
            <FieldError
              errors={parsed?.errors.map((message) => ({ message }))}
            />
          ) : null}
        </Field>
      </FieldGroup>

      {parsed?.valid ? (
        <div
          data-slot="mrz-parsed-summary"
          className="grid grid-cols-2 gap-2 rounded-2xl border bg-muted/40 p-3 text-xs sm:grid-cols-4"
        >
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground">Passenger</span>
            <span className="truncate font-medium">
              {parsed.surname} / {parsed.givenNames}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground">Document No.</span>
            <span className="font-mono font-medium">
              {parsed.documentNumber}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground">Nationality / Sex</span>
            <span className="font-mono font-medium">
              {parsed.nationality} • {parsed.sex}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground">Expiry</span>
            <span className="font-mono font-medium">
              {parsed.documentExpiry}
            </span>
          </div>
        </div>
      ) : null}

      {parsed?.valid && parsed.documentExpiry && travelDate ? (
        <PassportExpiryAlert
          expiryDate={parsed.documentExpiry}
          travelDate={travelDate}
          minMonths={minValidityMonths}
          overrideGranted={overrideGranted}
          onSupervisorOverride={onSupervisorOverride}
        />
      ) : null}
    </div>
  )
}
