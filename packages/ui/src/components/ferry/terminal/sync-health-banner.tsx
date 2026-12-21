"use client"

import { cn } from "cn"
import { AlertOctagonIcon, RefreshCwIcon, TriangleAlertIcon } from "lucide-react"

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"

export interface SyncHealthBannerProps {
  /** Positive integer when total registered exceeds vessel seat capacity */
  overbookedExcess?: number
  seatCapacity?: number
  totalRegistered?: number
  /** Count of passengers whose boarding pass has not yet synced to the terminal turnstile */
  unsyncedCount?: number
  onResendAll?: () => void
  resending?: boolean
  className?: string
}

export function SyncHealthBanner({
  overbookedExcess = 0,
  seatCapacity,
  totalRegistered,
  unsyncedCount = 0,
  onResendAll,
  resending = false,
  className,
}: SyncHealthBannerProps) {
  if (overbookedExcess <= 0 && unsyncedCount <= 0) {
    return null
  }

  return (
    <div
      data-slot="sync-health-banner"
      className={cn("flex flex-col gap-2", className)}
    >
      {overbookedExcess > 0 ? (
        <Alert variant="destructive" role="alert">
          <AlertOctagonIcon />
          <AlertTitle>
            Overbooking warning (+{overbookedExcess} over capacity)
          </AlertTitle>
          <AlertDescription>
            {seatCapacity !== undefined && totalRegistered !== undefined
              ? `Vessel capacity is ${seatCapacity}, currently registered ${totalRegistered}. Halt ticket sales immediately.`
              : "Vessel seat capacity has been exceeded. Halt ticket sales immediately."}
          </AlertDescription>
        </Alert>
      ) : null}

      {unsyncedCount > 0 ? (
        <Alert>
          <TriangleAlertIcon />
          <AlertTitle className="flex items-center gap-2">
            <span>Turnstile sync pending</span>
            <Badge variant="destructive" className="font-mono text-[11px]">
              {unsyncedCount}
            </Badge>
          </AlertTitle>
          <AlertDescription>
            {unsyncedCount} passenger boarding pass
            {unsyncedCount === 1 ? " has" : "es have"} not synced to the
            terminal gate. Resend before boarding begins.
          </AlertDescription>
          {onResendAll ? (
            <AlertAction>
              <Button
                type="button"
                size="xs"
                variant="destructive"
                disabled={resending}
                onClick={onResendAll}
              >
                <RefreshCwIcon
                  data-icon="inline-start"
                  className={cn(resending && "animate-spin")}
                />
                Resend all
              </Button>
            </AlertAction>
          ) : null}
        </Alert>
      ) : null}
    </div>
  )
}
