"use client"

import * as React from "react"
import type {
  FerryDensity,
  Money,
  PaymentTender,
  TenderAllocation,
  VoidRefundRequest,
} from "@ferry-ui/core/schemas"
import { formatMoney } from "@ferry-ui/core/utils"
import { cn } from "cn"
import {
  AlertTriangleIcon,
  BanknoteIcon,
  CreditCardIcon,
  PlusIcon,
  QrCodeIcon,
  ShieldAlertIcon,
  Trash2Icon,
  WalletIcon,
} from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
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
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group"

const TENDER_LABELS: Record<PaymentTender, string> = {
  cash: "Cash",
  card: "Card",
  qr: "QR Pay",
  agent_deposit: "Agent Deposit",
  gateway: "Gateway",
}

function tenderIcon(tender: PaymentTender) {
  switch (tender) {
    case "cash":
      return <BanknoteIcon className="size-3.5" />
    case "card":
      return <CreditCardIcon className="size-3.5" />
    case "qr":
      return <QrCodeIcon className="size-3.5" />
    case "agent_deposit":
    case "gateway":
      return <WalletIcon className="size-3.5" />
  }
}

export interface PaymentTenderPanelProps {
  orderNo: string
  totalDue: Money
  allocations?: TenderAllocation[]
  onAllocationsChange?: (next: TenderAllocation[]) => void
  onSettle: (allocations: TenderAllocation[]) => void
  onVoidRefund?: (request: VoidRefundRequest) => void
  enabledTenders?: PaymentTender[]
  agentDepositAvailable?: Money
  locale?: string
  density?: FerryDensity
  disabled?: boolean
  className?: string
}

export function PaymentTenderPanel({
  orderNo,
  totalDue,
  allocations: controlledAllocations,
  onAllocationsChange,
  onSettle,
  onVoidRefund,
  enabledTenders = ["cash", "card", "qr", "agent_deposit"],
  agentDepositAvailable,
  locale = "en-SG",
  density = "compact",
  disabled = false,
  className,
}: PaymentTenderPanelProps) {
  const [internalAllocations, setInternalAllocations] = React.useState<
    TenderAllocation[]
  >([
    {
      id: "tender-1",
      tender: enabledTenders[0] ?? "cash",
      amount: { amount: totalDue.amount, currency: totalDue.currency },
    },
  ])

  const allocations = controlledAllocations ?? internalAllocations
  const setAllocations = (next: TenderAllocation[]) => {
    if (onAllocationsChange) {
      onAllocationsChange(next)
    } else {
      setInternalAllocations(next)
    }
  }

  const [voidOpen, setVoidOpen] = React.useState(false)
  const [voidAction, setVoidAction] = React.useState<"void" | "refund">("void")
  const [voidReason, setVoidReason] = React.useState("")
  const [supervisorCode, setSupervisorCode] = React.useState("")
  const [approvedBy, setApprovedBy] = React.useState("")
  const [refundAmount, setRefundAmount] = React.useState(String(totalDue.amount))

  const round2 = (value: number) => Math.round(value * 100) / 100

  const allocatedTotal = round2(
    allocations.reduce((sum, item) => sum + (Number(item.amount.amount) || 0), 0)
  )
  const remaining = round2(totalDue.amount - allocatedTotal)

  const cashChangeTotal = round2(
    allocations.reduce((sum, item) => {
      if (item.tender !== "cash") return sum
      const received = item.cashReceived ?? 0
      const delta = received - item.amount.amount
      return sum + (delta > 0 ? delta : 0)
    }, 0)
  )

  const agentDepositUsed = round2(
    allocations
      .filter((item) => item.tender === "agent_deposit")
      .reduce((sum, item) => sum + (Number(item.amount.amount) || 0), 0)
  )
  const insufficientDeposit =
    agentDepositAvailable !== undefined &&
    agentDepositUsed > agentDepositAvailable.amount

  const hasInvalidAmount = allocations.some(
    (item) => !Number.isFinite(item.amount.amount) || item.amount.amount <= 0
  )

  const canSettle =
    !disabled &&
    allocations.length > 0 &&
    !hasInvalidAmount &&
    remaining === 0 &&
    !insufficientDeposit

  const updateRow = (
    id: string,
    patch: Partial<Omit<TenderAllocation, "id">>
  ) => {
    setAllocations(
      allocations.map((row) => {
        if (row.id !== id) return row
        const updated: TenderAllocation = { ...row, ...patch }
        if (updated.tender === "cash") {
          const received = updated.cashReceived ?? 0
          updated.changeDue =
            received > updated.amount.amount
              ? round2(received - updated.amount.amount)
              : 0
        } else {
          updated.cashReceived = undefined
          updated.changeDue = undefined
        }
        return updated
      })
    )
  }

  const addSplitRow = () => {
    const nextRemaining = remaining > 0 ? remaining : 0
    const used = new Set(allocations.map((a) => a.tender))
    const fallbackTender =
      enabledTenders.find((t) => !used.has(t)) ?? enabledTenders[0] ?? "cash"
    setAllocations([
      ...allocations,
      {
        id: `tender-${Date.now()}-${allocations.length + 1}`,
        tender: fallbackTender,
        amount: { amount: nextRemaining, currency: totalDue.currency },
      },
    ])
  }

  const removeRow = (id: string) => {
    if (allocations.length <= 1) return
    setAllocations(allocations.filter((row) => row.id !== id))
  }

  const handleConfirmVoidRefund = () => {
    if (!onVoidRefund || !voidReason.trim()) return
    const parsedRefund = Number(refundAmount)
    onVoidRefund({
      orderNo,
      action: voidAction,
      reason: voidReason.trim(),
      supervisorCode: supervisorCode.trim() || undefined,
      approvedBy: approvedBy.trim() || undefined,
      refundAmount:
        voidAction === "refund" && Number.isFinite(parsedRefund)
          ? {
              amount: Math.min(Math.max(parsedRefund, 0), totalDue.amount),
              currency: totalDue.currency,
            }
          : undefined,
    })
    setVoidOpen(false)
    setVoidReason("")
    setSupervisorCode("")
    setApprovedBy("")
  }

  const parsedRefundNum = Number(refundAmount)
  const canConfirmVoid =
    voidReason.trim().length > 0 &&
    (voidAction === "void" ||
      (Number.isFinite(parsedRefundNum) &&
        parsedRefundNum > 0 &&
        parsedRefundNum <= totalDue.amount))

  return (
    <Card
      size={density === "compact" ? "sm" : "default"}
      data-slot="payment-tender-panel"
      data-density={density}
      className={cn(className)}
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span>Payment settlement</span>
          <Badge variant="outline" className="font-mono">
            {orderNo}
          </Badge>
        </CardTitle>
        <CardDescription>
          Split across cash, card, QR, or prepaid travel agent deposit
        </CardDescription>
        {onVoidRefund ? (
          <CardAction>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={() => {
                setRefundAmount(String(totalDue.amount))
                setVoidOpen(true)
              }}
            >
              <ShieldAlertIcon data-icon="inline-start" />
              Void / Refund
            </Button>
          </CardAction>
        ) : null}
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-2 rounded-xl border bg-muted/40 p-2.5 text-xs">
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground uppercase">Total due</span>
            <span className="font-mono text-sm font-semibold tabular-nums">
              {formatMoney(totalDue, locale)}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground uppercase">Remaining</span>
            <span
              className={cn(
                "font-mono text-sm font-semibold tabular-nums",
                remaining === 0
                  ? "text-(--status-boarding-subtle-foreground)"
                  : "text-(--status-final-call-subtle-foreground)"
              )}
            >
              {formatMoney(
                { amount: Math.max(remaining, 0), currency: totalDue.currency },
                locale
              )}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 text-right">
            <span className="text-muted-foreground uppercase">Change due</span>
            <span className="font-mono text-sm font-semibold tabular-nums">
              {formatMoney(
                { amount: cashChangeTotal, currency: totalDue.currency },
                locale
              )}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {allocations.map((row, idx) => (
            <div
              key={row.id}
              data-slot="tender-row"
              className="grid grid-cols-1 gap-2 rounded-xl border p-2.5 sm:grid-cols-12 sm:items-end"
            >
              <Field className="sm:col-span-3">
                <FieldLabel htmlFor={`${row.id}-tender`}>
                  Tender {idx + 1}
                </FieldLabel>
                <Select
                  value={row.tender}
                  onValueChange={(next) => {
                    if (next) updateRow(row.id, { tender: next as PaymentTender })
                  }}
                >
                  <SelectTrigger id={`${row.id}-tender`} className="w-full">
                    <SelectValue>{TENDER_LABELS[row.tender]}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {enabledTenders.map((t) => (
                      <SelectItem key={t} value={t}>
                        {TENDER_LABELS[t]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field className="sm:col-span-3">
                <FieldLabel htmlFor={`${row.id}-amount`}>
                  Amount ({totalDue.currency})
                </FieldLabel>
                <Input
                  id={`${row.id}-amount`}
                  type="number"
                  min={0}
                  step="0.01"
                  value={String(row.amount.amount)}
                  onChange={(e) =>
                    updateRow(row.id, {
                      amount: {
                        amount: Number(e.target.value),
                        currency: totalDue.currency,
                      },
                    })
                  }
                  className="font-mono tabular-nums"
                />
              </Field>

              {row.tender === "cash" ? (
                <Field className="sm:col-span-4">
                  <FieldLabel htmlFor={`${row.id}-received`}>
                    Cash received
                  </FieldLabel>
                  <Input
                    id={`${row.id}-received`}
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="Exact amount"
                    value={
                      row.cashReceived !== undefined
                        ? String(row.cashReceived)
                        : ""
                    }
                    onChange={(e) =>
                      updateRow(row.id, {
                        cashReceived:
                          e.target.value === ""
                            ? undefined
                            : Number(e.target.value),
                      })
                    }
                    className="font-mono tabular-nums"
                  />
                </Field>
              ) : row.tender === "agent_deposit" ? (
                <div className="flex flex-col gap-1 sm:col-span-4">
                  <span className="text-xs font-medium text-muted-foreground">
                    Available deposit
                  </span>
                  <div className="flex h-8 items-center gap-1.5 rounded-xl bg-muted/60 px-2.5 text-xs">
                    {tenderIcon(row.tender)}
                    <span className="font-mono font-medium tabular-nums">
                      {agentDepositAvailable
                        ? formatMoney(agentDepositAvailable, locale)
                        : "Check host"}
                    </span>
                  </div>
                </div>
              ) : (
                <Field className="sm:col-span-4">
                  <FieldLabel htmlFor={`${row.id}-ref`}>Reference</FieldLabel>
                  <Input
                    id={`${row.id}-ref`}
                    placeholder={
                      row.tender === "qr" ? "QR ref / Tx ID" : "Approval code"
                    }
                    value={row.reference ?? ""}
                    onChange={(e) =>
                      updateRow(row.id, { reference: e.target.value })
                    }
                    className="font-mono"
                  />
                </Field>
              )}

              <div className="flex justify-end sm:col-span-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove tender ${idx + 1}`}
                  disabled={allocations.length <= 1}
                  onClick={() => removeRow(row.id)}
                >
                  <Trash2Icon className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={addSplitRow}
          >
            <PlusIcon data-icon="inline-start" />
            Add split tender
          </Button>

          {insufficientDeposit ? (
            <span className="flex items-center gap-1.5 text-xs font-medium text-(--status-cancelled-subtle-foreground)">
              <AlertTriangleIcon className="size-3.5" />
              Insufficient agent deposit balance
            </span>
          ) : remaining < 0 ? (
            <span className="flex items-center gap-1.5 text-xs font-medium text-(--status-cancelled-subtle-foreground)">
              <AlertTriangleIcon className="size-3.5" />
              Over-allocated by{" "}
              {formatMoney(
                { amount: Math.abs(remaining), currency: totalDue.currency },
                locale
              )}
            </span>
          ) : null}
        </div>
      </CardContent>

      <Separator />

      <CardFooter className="justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          Allocated:{" "}
          <span className="font-mono font-medium text-foreground tabular-nums">
            {formatMoney(
              { amount: allocatedTotal, currency: totalDue.currency },
              locale
            )}
          </span>
        </span>
        <Button
          type="button"
          data-agent-confirm="true"
          disabled={!canSettle}
          onClick={() => onSettle(allocations)}
        >
          Settle payment
        </Button>
      </CardFooter>

      {onVoidRefund ? (
        <Dialog open={voidOpen} onOpenChange={setVoidOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Supervisor Void / Refund</DialogTitle>
              <DialogDescription>
                Authorise an auditable reversal for order {orderNo}.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-3">
              <ToggleGroup
                aria-label="Reversal action"
                variant="outline"
                size="sm"
                value={[voidAction]}
                onValueChange={(next) => {
                  const picked = next[0] as "void" | "refund" | undefined
                  if (picked) setVoidAction(picked)
                }}
              >
                <ToggleGroupItem value="void">Void Order</ToggleGroupItem>
                <ToggleGroupItem value="refund">Partial / Full Refund</ToggleGroupItem>
              </ToggleGroup>

              {voidAction === "refund" ? (
                <Field>
                  <FieldLabel htmlFor="refund-amount">
                    Refund amount ({totalDue.currency})
                  </FieldLabel>
                  <Input
                    id="refund-amount"
                    type="number"
                    min={0}
                    max={totalDue.amount}
                    step="0.01"
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(e.target.value)}
                    className="font-mono tabular-nums"
                  />
                </Field>
              ) : null}

              <Field>
                <FieldLabel htmlFor="void-reason">Reason</FieldLabel>
                <Input
                  id="void-reason"
                  placeholder="Passenger missed sailing / duplicate charge"
                  value={voidReason}
                  onChange={(e) => setVoidReason(e.target.value)}
                />
              </Field>

              <div className="grid grid-cols-2 gap-2">
                <Field>
                  <FieldLabel htmlFor="supervisor-code">
                    Supervisor code
                  </FieldLabel>
                  <Input
                    id="supervisor-code"
                    placeholder="SUP-001"
                    value={supervisorCode}
                    onChange={(e) => setSupervisorCode(e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="approved-by">Approved by</FieldLabel>
                  <Input
                    id="approved-by"
                    placeholder="Name or ID"
                    value={approvedBy}
                    onChange={(e) => setApprovedBy(e.target.value)}
                  />
                </Field>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setVoidOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                data-agent-confirm="true"
                disabled={!canConfirmVoid}
                onClick={handleConfirmVoidRefund}
              >
                Confirm {voidAction === "void" ? "void" : "refund"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}
    </Card>
  )
}
