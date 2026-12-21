"use client"

import * as React from "react"
import type { PassportExpiryOptions } from "@ferry-ui/core/schemas"
import { checkPassportExpiry } from "@ferry-ui/core/utils"
import { cn } from "cn"
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  HomeIcon,
  InfoIcon,
  ShieldAlertIcon,
} from "lucide-react"

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"

export interface PassportExpiryAlertLabels {
  expiredTitle?: string
  strictFloorBlockedTitle?: string
  strictFloorOverrideTitle?: string
  advisoryTitle?: string
  repatriationTitle?: string
  incompleteTitle?: string
  advisoryAckLabel?: string
  supervisorOverrideButton?: string
}

export interface PassportExpiryAlertProps {
  expiryDate: string
  travelDate: string
  /** Legacy numeric month threshold or full two-tier options (defaults to 6m 11d strict / 7m 16d advisory) */
  minMonths?: number
  options?: PassportExpiryOptions
  overrideGranted?: boolean
  onSupervisorOverride?: () => void
  advisoryAcknowledged?: boolean
  onAdvisoryAckChange?: (acknowledged: boolean) => void
  labels?: PassportExpiryAlertLabels
  className?: string
}

export function PassportExpiryAlert({
  expiryDate,
  travelDate,
  minMonths,
  options,
  overrideGranted = false,
  onSupervisorOverride,
  advisoryAcknowledged = false,
  onAdvisoryAckChange,
  labels,
  className,
}: PassportExpiryAlertProps) {
  const ackId = React.useId()
  const check = React.useMemo(
    () =>
      checkPassportExpiry(
        expiryDate,
        travelDate,
        options ?? (minMonths !== undefined ? minMonths : {})
      ),
    [expiryDate, travelDate, minMonths, options]
  )

  if (check.tier === "valid") {
    return null
  }

  const isDestructive =
    (check.tier === "expired" || check.tier === "strict_floor") &&
    !overrideGranted

  const strictLabel =
    minMonths !== undefined
      ? `${minMonths} months`
      : `${options?.strictMonths ?? 6}m ${options?.strictDays ?? 11}d`
  const advisoryLabel =
    minMonths !== undefined
      ? `${minMonths + 1} months`
      : `${options?.advisoryMonths ?? 7}m ${options?.advisoryDays ?? 16}d`

  const title =
    check.tier === "expired"
      ? (labels?.expiredTitle ?? "Passport expired")
      : check.tier === "strict_floor"
        ? overrideGranted
          ? (labels?.strictFloorOverrideTitle ??
            `Supervisory override active (< ${strictLabel} validity)`)
          : (labels?.strictFloorBlockedTitle ??
            `Manifest blocked: < ${strictLabel} passport validity`)
        : check.tier === "advisory_ntl"
          ? (labels?.advisoryTitle ??
            `NTL risk advisory (< ${advisoryLabel} validity)`)
          : check.tier === "repatriation_exempt"
            ? (labels?.repatriationTitle ?? "Citizen repatriation (one-way)")
            : (labels?.incompleteTitle ?? "Passport issue date required")

  const description =
    check.tier === "expired"
      ? `Expired on ${expiryDate} (${Math.abs(check.daysRemaining)} days before sailing). Cannot clear cross-border manifest.`
      : check.tier === "incomplete"
        ? "Passport issue date must be recorded before check-in clearance."
        : check.tier === "repatriation_exempt"
          ? `Permitted for returning citizen despite ${check.monthsRemaining} months remaining from ${travelDate.slice(0, 10)}.`
          : check.tier === "advisory_ntl"
            ? `Expires on ${expiryDate} (${check.monthsRemaining} months remaining). Staff must confirm passenger was advised of possible NTL refusal risk.`
            : `Expires on ${expiryDate} (${check.monthsRemaining} months remaining from ${travelDate.slice(0, 10)}). Strict floor requires at least ${strictLabel}.`

  const icon =
    isDestructive ? (
      <ShieldAlertIcon />
    ) : check.tier === "advisory_ntl" ? (
      <AlertTriangleIcon />
    ) : check.tier === "repatriation_exempt" ? (
      <HomeIcon />
    ) : check.tier === "incomplete" ? (
      <InfoIcon />
    ) : (
      <CheckCircle2Icon />
    )

  return (
    <Alert
      data-slot="passport-expiry-alert"
      data-expiry-status={check.status}
      data-expiry-tier={check.tier}
      variant={isDestructive ? "destructive" : "default"}
      className={cn(className)}
    >
      {icon}
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="flex flex-col gap-2">
        <span>{description}</span>
        {check.tier === "advisory_ntl" && onAdvisoryAckChange ? (
          <label
            htmlFor={ackId}
            className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground"
          >
            <Checkbox
              id={ackId}
              checked={advisoryAcknowledged}
              onCheckedChange={(checked) =>
                onAdvisoryAckChange(checked === true)
              }
            />
            <span>
              {labels?.advisoryAckLabel ??
                "Confirm passenger has been advised of NTL validity risk"}
            </span>
          </label>
        ) : null}
      </AlertDescription>
      {check.tier === "strict_floor" &&
      onSupervisorOverride &&
      !overrideGranted ? (
        <AlertAction>
          <Button
            type="button"
            size="xs"
            variant="outline"
            data-agent-confirm={`Approve supervisory override for a passenger passport with under ${strictLabel} validity`}
            onClick={onSupervisorOverride}
          >
            {labels?.supervisorOverrideButton ?? "Supervisor override"}
          </Button>
        </AlertAction>
      ) : null}
    </Alert>
  )
}
