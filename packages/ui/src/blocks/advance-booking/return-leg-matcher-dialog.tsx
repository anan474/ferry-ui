"use client"

import * as React from "react"
import type {
  ReturnCandidateEligibility,
  ReturnCandidateLeg,
  ReturnMatchMode,
} from "@ferry-ui/core/schemas"
import { formatMoney } from "@ferry-ui/core/utils"
import { cn } from "cn"
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  SearchIcon,
} from "lucide-react"

import { Alert, AlertDescription } from "@workspace/ui/components/alert"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Separator } from "@workspace/ui/components/separator"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group"

const MODE_LABELS: Record<ReturnMatchMode, string> = {
  ARET: "ARET • Return",
  ATRET: "ATRET • Agent Tax",
  XCH: "XCH • Exchange",
}

const ELIGIBILITY_META: Record<
  ReturnCandidateEligibility,
  { label: string; className: string }
> = {
  eligible: {
    label: "Eligible",
    className:
      "bg-(--status-boarding-subtle) text-(--status-boarding-subtle-foreground)",
  },
  wrong_route: {
    label: "Wrong route",
    className:
      "bg-(--status-cancelled-subtle) text-(--status-cancelled-subtle-foreground)",
  },
  expired: {
    label: "Expired",
    className:
      "bg-(--status-final-call-subtle) text-(--status-final-call-subtle-foreground)",
  },
  already_redeemed: {
    label: "Redeemed",
    className:
      "bg-(--status-departed-subtle) text-(--status-departed-subtle-foreground)",
  },
  voided: {
    label: "Voided",
    className:
      "bg-(--status-cancelled-subtle) text-(--status-cancelled-subtle-foreground)",
  },
}

export interface ReturnLegMatcherDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  candidates: ReturnCandidateLeg[]
  initialMode?: ReturnMatchMode
  onSearchChange?: (query: string) => void
  onConfirmMatch: (leg: ReturnCandidateLeg, mode: ReturnMatchMode) => void
  locale?: string
}

export function ReturnLegMatcherDialog({
  open,
  onOpenChange,
  candidates,
  initialMode = "ARET",
  onSearchChange,
  onConfirmMatch,
  locale = "en-SG",
}: ReturnLegMatcherDialogProps) {
  const [mode, setMode] = React.useState<ReturnMatchMode>(initialMode)
  const [query, setQuery] = React.useState("")
  const [selectedId, setSelectedId] = React.useState<string | null>(null)

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setSelectedId(null)
    onOpenChange(nextOpen)
  }

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return candidates
    return candidates.filter(
      (leg) =>
        leg.ticketNo.toLowerCase().includes(q) ||
        leg.bookingRef.toLowerCase().includes(q) ||
        leg.passengerName.toLowerCase().includes(q) ||
        leg.passportNoMasked.toLowerCase().includes(q)
    )
  }, [candidates, query])

  const selectedLeg = filtered.find(
    (leg) => leg.ticketLegId === selectedId && leg.eligibility === "eligible"
  )

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Match Open Outward Ticket Leg</DialogTitle>
          <DialogDescription>
            Link a return redemption or ticket exchange to its original outward
            ticket leg (`origin_ticket_leg_id`).
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ToggleGroup
              aria-label="Return match mode"
              variant="outline"
              size="sm"
              value={[mode]}
              onValueChange={(next) => {
                const picked = next[0] as ReturnMatchMode | undefined
                if (picked) setMode(picked)
              }}
            >
              {(Object.keys(MODE_LABELS) as ReturnMatchMode[]).map((key) => (
                <ToggleGroupItem key={key} value={key}>
                  {MODE_LABELS[key]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search outward tickets"
              placeholder="Ticket no., booking ref, passport, or passenger name..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                onSearchChange?.(e.target.value)
              }}
              className="pl-8"
            />
          </div>

          <div className="flex max-h-80 flex-col gap-2 overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <Alert>
                <AlertCircleIcon className="size-4" />
                <AlertDescription>
                  No outward ticket legs matched your search.
                </AlertDescription>
              </Alert>
            ) : (
              filtered.map((leg) => {
                const meta = ELIGIBILITY_META[leg.eligibility]
                const isEligible = leg.eligibility === "eligible"
                const isSelected = selectedId === leg.ticketLegId
                return (
                  <button
                    key={leg.ticketLegId}
                    type="button"
                    disabled={!isEligible}
                    onClick={() => setSelectedId(leg.ticketLegId)}
                    className={cn(
                      "flex flex-col gap-1.5 rounded-xl border p-3 text-left transition-colors",
                      isEligible
                        ? "cursor-pointer hover:bg-muted/50"
                        : "cursor-not-allowed opacity-65",
                      isSelected && "border-primary bg-primary/5 ring-1 ring-primary"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold">
                          {leg.ticketNo}
                        </span>
                        <Badge variant="outline" className="font-mono text-[11px]">
                          {leg.bookingRef}
                        </Badge>
                        <Badge className={meta.className}>{meta.label}</Badge>
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold">
                        {leg.originCode}
                        <ArrowRightIcon className="size-3" />
                        {leg.destinationCode}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium">
                        {leg.passengerName}{" "}
                        <span className="font-mono text-muted-foreground">
                          ({leg.passportNoMasked})
                        </span>
                      </span>
                      <span className="text-muted-foreground">
                        {leg.operatorName} • {leg.departureDate}
                      </span>
                    </div>

                    {isEligible ? (
                      <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs">
                        {leg.escrowDestTax ? (
                          <span>
                            Escrow dest. tax:{" "}
                            <strong className="font-mono tabular-nums">
                              {formatMoney(leg.escrowDestTax, locale)}
                            </strong>
                          </span>
                        ) : null}
                        {leg.fareDelta ? (
                          <span>
                            Fare delta:{" "}
                            <strong className="font-mono tabular-nums">
                              {leg.fareDelta.amount > 0 ? "+" : ""}
                              {formatMoney(leg.fareDelta, locale)}
                            </strong>
                          </span>
                        ) : null}
                        {isSelected ? (
                          <span className="ml-auto inline-flex items-center gap-1 font-medium text-primary">
                            <CheckCircle2Icon className="size-3.5" />
                            Selected
                          </span>
                        ) : null}
                      </div>
                    ) : leg.reason ? (
                      <span className="text-xs text-(--status-cancelled-subtle-foreground)">
                        {leg.reason}
                      </span>
                    ) : null}
                  </button>
                )
              })
            )}
          </div>
        </div>

        <Separator />

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            data-agent-confirm="true"
            disabled={!selectedLeg}
            onClick={() => {
              if (!selectedLeg) return
              onConfirmMatch(selectedLeg, mode)
              handleOpenChange(false)
            }}
          >
            Confirm match ({mode})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
