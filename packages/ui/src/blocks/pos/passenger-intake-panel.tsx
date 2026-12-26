"use client"

import * as React from "react"
import type {
  FerryDensity,
  MrzParseResult,
  PassengerCategory,
  TravelClearanceState,
} from "@ferry-ui/core/schemas"
import { cn } from "cn"
import { IdCardIcon, ScanLineIcon, UserIcon } from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group"
import { PassengerCategoryToggle } from "../../components/ferry/passenger/passenger-category-toggle"
import { PassportExpiryAlert } from "../../components/ferry/passenger/passport-expiry-alert"
import { PassportMrzInput } from "../../components/ferry/passenger/passport-mrz-input"
import { TravelClearancePanel } from "../../components/ferry/passenger/travel-clearance-panel"

export interface PassengerIntakeValue {
  passportNo: string
  placeOfIssue: string
  issueDate: string
  expiryDate: string
  fullName: string
  gender: "M" | "F" | "X"
  dateOfBirth: string
  nationality: string
  phone: string
  email: string
  category: PassengerCategory
}

export interface PassengerIntakePanelProps {
  value: PassengerIntakeValue
  onChange: (next: PassengerIntakeValue) => void
  travelDate: string
  seatBadge?: string
  bookingCodeBadge?: string
  lookupStatus?: "standby" | "found" | "new"
  clearance?: TravelClearanceState
  onClearanceChange?: (next: TravelClearanceState) => void
  canSupervisorOverride?: boolean
  supervisorName?: string
  overrideGranted?: boolean
  onSupervisorOverride?: () => void
  advisoryAcknowledged?: boolean
  onAdvisoryAckChange?: (acknowledged: boolean) => void
  onRetrieveScan?: () => void
  onLookupPassport?: (passportNo: string) => void
  duplicateWarning?: string | null
  overrideReason?: string
  onOverrideReasonChange?: (reason: string) => void
  density?: FerryDensity
  className?: string
}

export function PassengerIntakePanel({
  value,
  onChange,
  travelDate,
  seatBadge,
  bookingCodeBadge,
  lookupStatus = "standby",
  clearance,
  onClearanceChange,
  canSupervisorOverride = false,
  supervisorName,
  overrideGranted = false,
  onSupervisorOverride,
  advisoryAcknowledged = false,
  onAdvisoryAckChange,
  onRetrieveScan,
  onLookupPassport,
  duplicateWarning = null,
  overrideReason = "",
  onOverrideReasonChange,
  density = "default",
  className,
}: PassengerIntakePanelProps) {
  const [mrzRaw, setMrzRaw] = React.useState("")
  const idPrefix = React.useId()

  const handleParsed = React.useCallback(
    (result: MrzParseResult) => {
      if (!result.valid) return
      onChange({
        ...value,
        passportNo: result.documentNumber ?? value.passportNo,
        placeOfIssue: result.issuingCountry ?? value.placeOfIssue,
        expiryDate: result.documentExpiry ?? value.expiryDate,
        fullName: [result.surname, result.givenNames]
          .filter(Boolean)
          .join(" / "),
        gender: result.sex ?? value.gender,
        dateOfBirth: result.dateOfBirth ?? value.dateOfBirth,
        nationality: result.nationality ?? value.nationality,
      })
    },
    [onChange, value]
  )

  const updateField = <K extends keyof PassengerIntakeValue>(
    key: K,
    nextVal: PassengerIntakeValue[K]
  ) => {
    onChange({ ...value, [key]: nextVal })
  }

  const profileRows: Array<[string, string]> = [
    ["Passport No", value.passportNo || "—"],
    ["Full Name", value.fullName || "—"],
    ["Gender", value.gender],
    ["Date of Birth", value.dateOfBirth || "—"],
    ["Nationality", value.nationality || "—"],
    ["Place of Issue", value.placeOfIssue || "—"],
    ["Issue Date", value.issueDate || "—"],
    ["Expiry Date", value.expiryDate || "—"],
    ["Phone / WA", value.phone || "—"],
    ["Email", value.email || "—"],
  ]

  return (
    <div
      data-slot="passenger-intake-panel"
      data-density={density}
      className={cn("grid grid-cols-1 gap-4 lg:grid-cols-12", className)}
    >
      {/* Left panel: Profile summary & live two-tier validity */}
      <Card className="lg:col-span-5">
        <CardHeader className="flex flex-row items-center justify-between gap-2 border-b pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="flex items-center gap-1.5 text-sm">
              <IdCardIcon className="size-4 text-primary" />
              Passport Profile
            </CardTitle>
            {seatBadge ? <Badge variant="secondary">{seatBadge}</Badge> : null}
            {bookingCodeBadge ? (
              <Badge variant="outline" className="font-mono">
                {bookingCodeBadge}
              </Badge>
            ) : null}
          </div>
          <Badge
            variant={
              lookupStatus === "found"
                ? "default"
                : lookupStatus === "new"
                  ? "secondary"
                  : "outline"
            }
            className="capitalize"
          >
            {lookupStatus}
          </Badge>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 pt-4">
          {value.expiryDate ? (
            <PassportExpiryAlert
              expiryDate={value.expiryDate}
              travelDate={travelDate}
              options={{ issueDate: value.issueDate }}
              overrideGranted={overrideGranted}
              onSupervisorOverride={onSupervisorOverride}
              advisoryAcknowledged={advisoryAcknowledged}
              onAdvisoryAckChange={onAdvisoryAckChange}
            />
          ) : null}

          <div className="overflow-hidden rounded-xl border">
            <table className="w-full border-collapse text-xs">
              <tbody className="divide-y">
                {profileRows.map(([label, val]) => (
                  <tr key={label}>
                    <td className="w-2/5 bg-muted/50 px-3 py-1.5 font-medium text-muted-foreground">
                      {label}
                    </td>
                    <td className="px-3 py-1.5 font-mono font-medium">
                      {val}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Right panel: MRZ swipe + dual-column passport & identity + clearance */}
      <Card className="lg:col-span-7">
        <CardHeader className="flex flex-row items-center justify-between gap-2 border-b pb-3">
          <CardTitle className="flex items-center gap-1.5 text-sm">
            <UserIcon className="size-4 text-primary" />
            Passenger Intake &amp; Travel Documentation
          </CardTitle>
          {onRetrieveScan ? (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={onRetrieveScan}
              title="Retrieve latest passport scan (Alt+R)"
            >
              <ScanLineIcon data-icon="inline-start" />
              Retrieve scan
            </Button>
          ) : null}
        </CardHeader>
        <CardContent className="flex flex-col gap-4 pt-4">
          <PassportMrzInput
            value={mrzRaw}
            onValueChange={setMrzRaw}
            onParsed={handleParsed}
            travelDate={travelDate}
            overrideGranted={overrideGranted}
            onSupervisorOverride={onSupervisorOverride}
          />

          {clearance && onClearanceChange ? (
            <TravelClearancePanel
              clearance={clearance}
              onChange={onClearanceChange}
              canOverride={canSupervisorOverride}
              supervisorName={supervisorName}
            />
          ) : null}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Passport Document Column */}
            <div className="flex flex-col gap-2.5 rounded-xl border bg-muted/20 p-3">
              <div className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Passport Document
              </div>
              <Field>
                <FieldLabel htmlFor={`${idPrefix}-passportNo`}>
                  Passport number
                </FieldLabel>
                <div className="flex items-center gap-1.5">
                  <Input
                    id={`${idPrefix}-passportNo`}
                    value={value.passportNo}
                    onChange={(e) =>
                      updateField("passportNo", e.target.value.toUpperCase())
                    }
                    className="font-mono uppercase"
                  />
                  {onLookupPassport ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!value.passportNo.trim()}
                      onClick={() => onLookupPassport(value.passportNo.trim())}
                    >
                      Lookup
                    </Button>
                  ) : null}
                </div>
                {duplicateWarning ? (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {duplicateWarning}
                  </p>
                ) : null}
                {overrideGranted && onOverrideReasonChange ? (
                  <Input
                    aria-label="Manual override reason"
                    placeholder="Audit reason for override..."
                    value={overrideReason}
                    onChange={(e) => onOverrideReasonChange(e.target.value)}
                    className="text-xs"
                  />
                ) : null}
              </Field>
              <Field>
                <FieldLabel htmlFor={`${idPrefix}-placeOfIssue`}>
                  Place of issue
                </FieldLabel>
                <Input
                  id={`${idPrefix}-placeOfIssue`}
                  value={value.placeOfIssue}
                  onChange={(e) =>
                    updateField("placeOfIssue", e.target.value.toUpperCase())
                  }
                  className="font-mono uppercase"
                />
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field>
                  <FieldLabel htmlFor={`${idPrefix}-issueDate`}>
                    Issue date
                  </FieldLabel>
                  <Input
                    id={`${idPrefix}-issueDate`}
                    type="date"
                    value={value.issueDate}
                    onChange={(e) => updateField("issueDate", e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor={`${idPrefix}-expiryDate`}>
                    Expiry date
                  </FieldLabel>
                  <Input
                    id={`${idPrefix}-expiryDate`}
                    type="date"
                    value={value.expiryDate}
                    onChange={(e) => updateField("expiryDate", e.target.value)}
                  />
                </Field>
              </div>
            </div>

            {/* Passenger Identity Column */}
            <div className="flex flex-col gap-2.5 rounded-xl border bg-muted/20 p-3">
              <div className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Passenger Identity
              </div>
              <Field>
                <FieldLabel htmlFor={`${idPrefix}-fullName`}>
                  Full name
                </FieldLabel>
                <Input
                  id={`${idPrefix}-fullName`}
                  value={value.fullName}
                  onChange={(e) =>
                    updateField("fullName", e.target.value.toUpperCase())
                  }
                  className="uppercase"
                />
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field>
                  <FieldLabel htmlFor={`${idPrefix}-dob`}>
                    Date of birth
                  </FieldLabel>
                  <Input
                    id={`${idPrefix}-dob`}
                    type="date"
                    value={value.dateOfBirth}
                    onChange={(e) => updateField("dateOfBirth", e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor={`${idPrefix}-nat`}>
                    Nationality
                  </FieldLabel>
                  <Input
                    id={`${idPrefix}-nat`}
                    value={value.nationality}
                    onChange={(e) =>
                      updateField("nationality", e.target.value.toUpperCase())
                    }
                    className="font-mono uppercase"
                  />
                </Field>
              </div>
              <Field>
                <FieldLabel>Gender</FieldLabel>
                <ToggleGroup
                  aria-label="Passenger gender"
                  variant="outline"
                  size="sm"
                  value={[value.gender]}
                  onValueChange={(next) => {
                    const g = next[0] as "M" | "F" | "X" | undefined
                    if (g) updateField("gender", g)
                  }}
                >
                  <ToggleGroupItem value="M">Male</ToggleGroupItem>
                  <ToggleGroupItem value="F">Female</ToggleGroupItem>
                  <ToggleGroupItem value="X">Other</ToggleGroupItem>
                </ToggleGroup>
              </Field>
              <Field>
                <FieldLabel>Category</FieldLabel>
                <PassengerCategoryToggle
                  value={value.category}
                  onValueChange={(cat) => updateField("category", cat)}
                />
              </Field>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor={`${idPrefix}-phone`}>
                Phone / WhatsApp
              </FieldLabel>
              <Input
                id={`${idPrefix}-phone`}
                value={value.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="+62 812 ..."
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${idPrefix}-email`}>Email</FieldLabel>
              <Input
                id={`${idPrefix}-email`}
                type="email"
                value={value.email}
                onChange={(e) =>
                  updateField("email", e.target.value.toLowerCase())
                }
                placeholder="passenger@example.com"
              />
            </Field>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
