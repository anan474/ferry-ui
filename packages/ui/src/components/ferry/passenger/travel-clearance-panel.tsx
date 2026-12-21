"use client"

import * as React from "react"
import type {
  TravelClearanceState,
  VisaExemptionDocType,
} from "@ferry-ui/core/schemas"
import { cn } from "cn"
import { CheckCircle2Icon, ShieldAlertIcon, ShieldCheckIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"

const EXEMPTION_DOC_OPTIONS: Array<{
  value: VisaExemptionDocType
  label: string
}> = [
  { value: "EVISA", label: "EVISA — Electronic Visa" },
  { value: "SINGAPORE_PR", label: "SINGAPORE_PR — Blue IC" },
  { value: "KITAS_KITAP", label: "KITAS_KITAP — Stay Permit" },
  { value: "MALAYSIA_EP", label: "MALAYSIA_EP — Employment / Long Term Pass" },
  {
    value: "IMMIGRATION_PORT_WAIVER",
    label: "IMMIGRATION_PORT_WAIVER — Port Waiver / Special Permit",
  },
]

export interface TravelClearancePanelLabels {
  voaTitle?: string
  voaAckLabel?: string
  visaTitle?: string
  visaBadge?: string
  cashierBlockedText?: string
  docTypeLabel?: string
  docTypePlaceholder?: string
  referenceNoLabel?: string
  referenceNoPlaceholder?: string
  approveButton?: string
}

export interface TravelClearancePanelProps {
  clearance: TravelClearanceState
  onChange: (next: TravelClearanceState) => void
  /** When true, renders supervisor exemption fields instead of cashier-hold alert */
  canOverride?: boolean
  supervisorName?: string
  labels?: TravelClearancePanelLabels
  className?: string
}

export function TravelClearancePanel({
  clearance,
  onChange,
  canOverride = false,
  supervisorName,
  labels,
  className,
}: TravelClearancePanelProps) {
  const voaId = React.useId()
  const docTypeId = React.useId()
  const refId = React.useId()

  if (clearance.type === "none") {
    return null
  }

  if (clearance.type === "voa_advisory") {
    return (
      <Alert
        data-slot="travel-clearance-panel"
        data-clearance-type="voa_advisory"
        className={cn(className)}
      >
        <ShieldCheckIcon />
        <AlertTitle>
          {labels?.voaTitle ?? "Visa on Arrival (VoA) / e-VoA Advisory"}
        </AlertTitle>
        <AlertDescription className="flex flex-col gap-2">
          <span>
            {clearance.message ??
              "Passenger is eligible for Visa on Arrival and must settle the fee at the destination port."}
          </span>
          <label
            htmlFor={voaId}
            className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground"
          >
            <Checkbox
              id={voaId}
              checked={clearance.acknowledged}
              onCheckedChange={(checked) =>
                onChange({ ...clearance, acknowledged: checked === true })
              }
            />
            <span>
              {labels?.voaAckLabel ??
                "Confirm passenger informed of VoA fee and requirements"}
            </span>
          </label>
        </AlertDescription>
      </Alert>
    )
  }

  const readyToApprove = Boolean(
    clearance.docType && clearance.referenceNo?.trim()
  )

  return (
    <div
      data-slot="travel-clearance-panel"
      data-clearance-type="visa_required"
      className={cn(
        "flex flex-col gap-2.5 rounded-xl border border-(--status-delayed)/50 bg-(--status-delayed-subtle)/40 p-3",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <ShieldAlertIcon className="size-4 text-destructive" />
          <span>
            {labels?.visaTitle ?? "Travel Clearance & Visa Override"}
          </span>
        </div>
        <Badge variant="destructive" className="text-[10px]">
          {labels?.visaBadge ?? "VISA REQUIRED"}
        </Badge>
      </div>

      <p className="text-xs text-muted-foreground">
        {clearance.message ??
          "Passenger requires a valid visa or stay permit exemption for the destination port."}
      </p>

      {!canOverride ? (
        <Alert variant="destructive">
          <AlertDescription>
            {labels?.cashierBlockedText ??
              "This nationality requires a valid visa/entry permit and must be processed by a Supervisor or Administrator."}
          </AlertDescription>
        </Alert>
      ) : (
        <div className="flex flex-col gap-2.5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor={docTypeId}>
                {labels?.docTypeLabel ?? "Document exemption type"}
              </FieldLabel>
              <Select
                value={clearance.docType ?? ""}
                onValueChange={(nextValue) =>
                  onChange({
                    ...clearance,
                    docType: String(nextValue ?? "") as VisaExemptionDocType | "",
                  })
                }
              >
                <SelectTrigger
                  id={docTypeId}
                  aria-label={
                    labels?.docTypeLabel ?? "Document exemption type"
                  }
                >
                  <SelectValue
                    placeholder={
                      labels?.docTypePlaceholder ?? "Select exemption type"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {EXEMPTION_DOC_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor={refId}>
                {labels?.referenceNoLabel ?? "Visa / permit reference no."}
              </FieldLabel>
              <Input
                id={refId}
                value={clearance.referenceNo ?? ""}
                onChange={(event) =>
                  onChange({
                    ...clearance,
                    referenceNo: event.target.value.toUpperCase(),
                  })
                }
                placeholder={
                  labels?.referenceNoPlaceholder ?? "e.g. EV202611001"
                }
                className="font-mono uppercase"
              />
            </Field>
          </div>

          {clearance.approvedBy ? (
            <div className="flex items-center gap-1.5 rounded-lg bg-(--status-boarding-subtle) px-2.5 py-1.5 text-xs font-medium text-(--status-boarding-subtle-foreground)">
              <CheckCircle2Icon className="size-3.5" />
              <span>Supervisor override active: {clearance.approvedBy}</span>
            </div>
          ) : (
            <div className="flex justify-end">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!readyToApprove}
                data-agent-confirm="Approve supervisory visa exemption override for cross-border passenger"
                onClick={() =>
                  onChange({
                    ...clearance,
                    acknowledged: true,
                    approvedBy: supervisorName ?? "Supervisor",
                  })
                }
              >
                {labels?.approveButton ?? "Authorize visa override"}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
