"use client"

import * as React from "react"
import type {
  BunkerDeliveryDraft,
  BunkerFuelGrade,
  BunkerUnit,
  FerryDensity,
} from "@ferry-ui/core/schemas"
import { formatMoney } from "@ferry-ui/core/utils"
import { cn } from "cn"
import { AlertCircleIcon, FuelIcon } from "lucide-react"

import { Alert, AlertDescription } from "@workspace/ui/components/alert"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Separator } from "@workspace/ui/components/separator"
import { Textarea } from "@workspace/ui/components/textarea"

const FUEL_GRADES: BunkerFuelGrade[] = ["MGO", "HSD", "VLSFO", "LNG"]

export interface BunkerMeterFormProps {
  initialDraft: BunkerDeliveryDraft
  onSubmit: (
    draft: BunkerDeliveryDraft,
    computed: { netVolume: number; totalAmount: number }
  ) => void
  locale?: string
  density?: FerryDensity
  disabled?: boolean
  className?: string
}

export function BunkerMeterForm({
  initialDraft,
  onSubmit,
  locale = "en-SG",
  density = "compact",
  disabled = false,
  className,
}: BunkerMeterFormProps) {
  const [draft, setDraft] = React.useState<BunkerDeliveryDraft>(initialDraft)

  const update = <K extends keyof BunkerDeliveryDraft>(
    key: K,
    value: BunkerDeliveryDraft[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  const netVolume =
    Number.isFinite(draft.meterStart) && Number.isFinite(draft.meterEnd)
      ? Math.round((draft.meterEnd - draft.meterStart) * 100) / 100
      : 0

  const meterError =
    draft.meterStart < 0 || draft.meterEnd < 0
      ? "Meter readings cannot be negative."
      : draft.meterEnd <= draft.meterStart
        ? "End meter reading must be greater than start reading."
        : null

  const totalAmount =
    netVolume > 0 && Number.isFinite(draft.unitRate.amount)
      ? Math.round(netVolume * draft.unitRate.amount * 100) / 100
      : 0

  const canSubmit =
    !disabled &&
    !meterError &&
    draft.vesselName.trim().length > 0 &&
    draft.supplierName.trim().length > 0 &&
    draft.deliveryNoteNo.trim().length > 0 &&
    draft.unitRate.amount > 0

  return (
    <Card
      size={density === "compact" ? "sm" : "default"}
      data-slot="bunker-meter-form"
      data-density={density}
      className={cn(className)}
    >
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          <FuelIcon className="size-4 text-muted-foreground" />
          <span>Bunker Delivery Metering</span>
          <Badge variant="outline" className="font-mono">
            {draft.deliveryNoteNo || "NEW BDN"}
          </Badge>
        </CardTitle>
        <CardDescription>
          Record flow-meter start/end delta, fuel specification, and tariff
          preview
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="bunker-vessel">Vessel name</FieldLabel>
            <Input
              id="bunker-vessel"
              value={draft.vesselName}
              onChange={(e) => update("vesselName", e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="bunker-voyage">
              Voyage no. (optional)
            </FieldLabel>
            <Input
              id="bunker-voyage"
              value={draft.voyageNumber ?? ""}
              onChange={(e) => update("voyageNumber", e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="bunker-supplier">Supplier</FieldLabel>
            <Input
              id="bunker-supplier"
              value={draft.supplierName}
              onChange={(e) => update("supplierName", e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="bunker-bdn">Delivery note (BDN)</FieldLabel>
            <Input
              id="bunker-bdn"
              className="font-mono"
              value={draft.deliveryNoteNo}
              onChange={(e) => update("deliveryNoteNo", e.target.value)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field>
            <FieldLabel htmlFor="bunker-grade">Fuel grade</FieldLabel>
            <Select
              value={draft.fuelGrade}
              onValueChange={(next) => {
                if (next) update("fuelGrade", next)
              }}
            >
              <SelectTrigger id="bunker-grade" className="w-full">
                <SelectValue>{draft.fuelGrade}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {FUEL_GRADES.map((grade) => (
                  <SelectItem key={grade} value={grade}>
                    {grade}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="bunker-unit">Unit</FieldLabel>
            <Select
              value={draft.unit}
              onValueChange={(next) => {
                if (next === "L" || next === "MT")
                  update("unit", next as BunkerUnit)
              }}
            >
              <SelectTrigger id="bunker-unit" className="w-full">
                <SelectValue>{draft.unit}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="L">L (Litres)</SelectItem>
                <SelectItem value="MT">MT (Metric Tonnes)</SelectItem>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="bunker-start">Meter start</FieldLabel>
            <Input
              id="bunker-start"
              type="number"
              min={0}
              step="0.01"
              className="font-mono tabular-nums"
              value={String(draft.meterStart)}
              onChange={(e) => update("meterStart", Number(e.target.value))}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="bunker-end">Meter end</FieldLabel>
            <Input
              id="bunker-end"
              type="number"
              min={0}
              step="0.01"
              className="font-mono tabular-nums"
              value={String(draft.meterEnd)}
              onChange={(e) => update("meterEnd", Number(e.target.value))}
            />
          </Field>
        </div>

        {meterError ? (
          <Alert variant="destructive">
            <AlertCircleIcon className="size-4" />
            <AlertDescription>{meterError}</AlertDescription>
          </Alert>
        ) : null}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Field>
            <FieldLabel htmlFor="bunker-rate">
              Unit rate ({draft.unitRate.currency}/{draft.unit})
            </FieldLabel>
            <Input
              id="bunker-rate"
              type="number"
              min={0}
              step="0.01"
              className="font-mono tabular-nums"
              value={String(draft.unitRate.amount)}
              onChange={(e) =>
                update("unitRate", {
                  ...draft.unitRate,
                  amount: Number(e.target.value),
                })
              }
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="bunker-density">
              Density (kg/L, optional)
            </FieldLabel>
            <Input
              id="bunker-density"
              type="number"
              step="0.001"
              className="font-mono tabular-nums"
              value={draft.density !== undefined ? String(draft.density) : ""}
              onChange={(e) =>
                update(
                  "density",
                  e.target.value === "" ? undefined : Number(e.target.value)
                )
              }
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="bunker-temp">
              Temp °C (optional)
            </FieldLabel>
            <Input
              id="bunker-temp"
              type="number"
              step="0.1"
              className="font-mono tabular-nums"
              value={
                draft.temperatureC !== undefined
                  ? String(draft.temperatureC)
                  : ""
              }
              onChange={(e) =>
                update(
                  "temperatureC",
                  e.target.value === "" ? undefined : Number(e.target.value)
                )
              }
            />
          </Field>
        </div>

        {/* Live computed summary */}
        <div className="grid grid-cols-2 gap-3 rounded-xl border bg-muted/40 p-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-[11px] text-muted-foreground uppercase">
              Net delivered volume
            </span>
            <span className="font-mono text-lg font-bold tabular-nums">
              {netVolume > 0 ? netVolume.toLocaleString(locale) : "0"}{" "}
              {draft.unit}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 text-right">
            <span className="text-[11px] text-muted-foreground uppercase">
              Estimated tariff total
            </span>
            <span className="font-mono text-lg font-bold tabular-nums">
              {formatMoney(
                { amount: totalAmount, currency: draft.unitRate.currency },
                locale
              )}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="bunker-witness">
              Witness / Chief engineer
            </FieldLabel>
            <Input
              id="bunker-witness"
              value={draft.witnessName ?? ""}
              onChange={(e) => update("witnessName", e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="bunker-notes">
              Correction / delivery remarks
            </FieldLabel>
            <Textarea
              id="bunker-notes"
              rows={2}
              value={draft.notes ?? ""}
              onChange={(e) => update("notes", e.target.value)}
            />
          </Field>
        </div>
      </CardContent>

      <Separator />

      <CardFooter className="justify-end">
        <Button
          type="button"
          data-agent-confirm="true"
          disabled={!canSubmit}
          onClick={() => onSubmit(draft, { netVolume, totalAmount })}
        >
          Record delivery
        </Button>
      </CardFooter>
    </Card>
  )
}
