"use client"

import * as React from "react"
import type {
  AgentDepositAccount,
  AgentDepositLedgerEntry,
  DepositLedgerEntryKind,
  FerryDensity,
} from "@ferry-ui/core/schemas"
import { formatMoney, formatPortDateTime } from "@ferry-ui/core/utils"
import { cn } from "cn"
import {
  AlertTriangleIcon,
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  SlidersHorizontalIcon,
  WalletIcon,
} from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"

const KIND_LABELS: Record<DepositLedgerEntryKind, string> = {
  topup: "Top-up",
  debit: "Debit",
  refund: "Refund",
  hold: "Hold",
  release: "Release",
  adjustment: "Adjustment",
}

const KIND_STYLES: Record<DepositLedgerEntryKind, string> = {
  topup: "bg-(--status-boarding-subtle) text-(--status-boarding-subtle-foreground)",
  debit: "bg-(--status-cancelled-subtle) text-(--status-cancelled-subtle-foreground)",
  refund: "bg-(--status-scheduled-subtle) text-(--status-scheduled-subtle-foreground)",
  hold: "bg-(--status-final-call-subtle) text-(--status-final-call-subtle-foreground)",
  release: "bg-(--status-boarding-subtle) text-(--status-boarding-subtle-foreground)",
  adjustment: "bg-(--status-departed-subtle) text-(--status-departed-subtle-foreground)",
}

export interface AgentDepositLedgerCardProps {
  account: AgentDepositAccount
  entries: AgentDepositLedgerEntry[]
  timezone?: string
  locale?: string
  density?: FerryDensity
  onTopUp?: () => void
  onAdjust?: () => void
  className?: string
}

export function AgentDepositLedgerCard({
  account,
  entries,
  timezone = "Asia/Kuala_Lumpur",
  locale = "en-SG",
  density = "compact",
  onTopUp,
  onAdjust,
  className,
}: AgentDepositLedgerCardProps) {
  const [kindFilter, setKindFilter] = React.useState<
    "all" | DepositLedgerEntryKind
  >("all")
  const [query, setQuery] = React.useState("")

  const isLowBalance =
    account.availableBalance.amount <= account.lowBalanceThreshold.amount

  const filteredEntries = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return entries.filter((entry) => {
      if (kindFilter !== "all" && entry.kind !== kindFilter) return false
      if (!q) return true
      return (
        entry.referenceNo.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.createdBy.toLowerCase().includes(q)
      )
    })
  }, [entries, kindFilter, query])

  return (
    <Card
      size={density === "compact" ? "sm" : "default"}
      data-slot="agent-deposit-ledger-card"
      data-density={density}
      className={cn(className)}
    >
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          <WalletIcon className="size-4 text-muted-foreground" />
          <span>{account.agentName}</span>
          <Badge variant="outline" className="font-mono">
            {account.agentCode}
          </Badge>
          {isLowBalance ? (
            <Badge className="bg-(--status-final-call-subtle) text-(--status-final-call-subtle-foreground)">
              <AlertTriangleIcon data-icon="inline-start" />
              Low balance
            </Badge>
          ) : null}
        </CardTitle>
        <CardDescription>
          Prepaid deposit account {account.accountId} • Append-only ledger
        </CardDescription>
        <CardAction className="flex flex-wrap items-center gap-1.5">
          {onAdjust ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-agent-confirm="true"
              onClick={onAdjust}
            >
              <SlidersHorizontalIcon data-icon="inline-start" />
              Adjust
            </Button>
          ) : null}
          {onTopUp ? (
            <Button
              type="button"
              size="sm"
              data-agent-confirm="true"
              onClick={onTopUp}
            >
              <ArrowDownLeftIcon data-icon="inline-start" />
              Top up
            </Button>
          ) : null}
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        {/* Balance strip */}
        <div className="grid grid-cols-1 gap-2 rounded-xl border bg-muted/30 p-3 sm:grid-cols-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-[11px] text-muted-foreground uppercase">
              Available balance
            </span>
            <span
              className={cn(
                "font-mono text-lg font-bold tabular-nums",
                isLowBalance && "text-(--status-final-call-subtle-foreground)"
              )}
            >
              {formatMoney(account.availableBalance, locale)}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[11px] text-muted-foreground uppercase">
              Held (advance blocks)
            </span>
            <span className="font-mono text-base font-semibold tabular-nums">
              {formatMoney(account.heldBalance, locale)}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[11px] text-muted-foreground uppercase">
              Credit limit
            </span>
            <span className="font-mono text-base font-semibold tabular-nums">
              {formatMoney(account.creditLimit, locale)}
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <Input
            aria-label="Filter ledger entries"
            placeholder="Search reference, description, or actor..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-w-52 flex-1"
          />
          <Select
            value={kindFilter}
            onValueChange={(next) => {
              if (next)
                setKindFilter(next as "all" | DepositLedgerEntryKind)
            }}
          >
            <SelectTrigger aria-label="Entry kind filter" className="w-40">
              <SelectValue>
                {kindFilter === "all" ? "All kinds" : KIND_LABELS[kindFilter]}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All kinds</SelectItem>
              {(Object.keys(KIND_LABELS) as DepositLedgerEntryKind[]).map(
                (kind) => (
                  <SelectItem key={kind} value={kind}>
                    {KIND_LABELS[kind]}
                  </SelectItem>
                )
              )}
            </SelectContent>
          </Select>
        </div>

        <Separator />

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Kind</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Running Bal.</TableHead>
                <TableHead>By</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-6 text-center text-sm text-muted-foreground"
                  >
                    No ledger entries match the current filters.
                  </TableCell>
                </TableRow>
              ) : (
                filteredEntries.map((entry) => {
                  const isPositive = entry.amount.amount > 0
                  return (
                    <TableRow key={entry.id}>
                      <TableCell className="whitespace-nowrap font-mono text-xs tabular-nums">
                        {formatPortDateTime(entry.timestamp, timezone)}
                      </TableCell>
                      <TableCell>
                        <Badge className={KIND_STYLES[entry.kind]}>
                          {KIND_LABELS[entry.kind]}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {entry.referenceNo}
                      </TableCell>
                      <TableCell className="max-w-xs truncate text-sm">
                        {entry.description}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right font-mono text-xs font-semibold tabular-nums",
                          isPositive
                            ? "text-(--status-boarding-subtle-foreground)"
                            : "text-(--status-cancelled-subtle-foreground)"
                        )}
                      >
                        <span className="inline-flex items-center gap-0.5">
                          {isPositive ? (
                            <ArrowDownLeftIcon className="size-3" />
                          ) : (
                            <ArrowUpRightIcon className="size-3" />
                          )}
                          {isPositive ? "+" : ""}
                          {formatMoney(entry.amount, locale)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">
                        {formatMoney(entry.runningBalance, locale)}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {entry.createdBy}
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
