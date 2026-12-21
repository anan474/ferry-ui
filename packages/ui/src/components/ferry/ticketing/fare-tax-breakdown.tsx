import type { FareBreakdown, FerryDensity } from "@ferry-ui/core/schemas"
import { formatMoney } from "@ferry-ui/core/utils"
import { cn } from "cn"
import { ReceiptTextIcon } from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Separator } from "@workspace/ui/components/separator"

const TICKET_TYPE_LABELS: Record<FareBreakdown["ticketType"], string> = {
  one_way: "One Way",
  two_way_standard: "Two Way (TWA)",
  two_way_all_in: "All-In Two Way (ATWA)",
}

export interface FareTaxBreakdownProps {
  breakdown: FareBreakdown
  title?: string
  subtitle?: string
  locale?: string
  density?: FerryDensity
  className?: string
}

export function FareTaxBreakdown({
  breakdown,
  title = "Fare & seaport tax breakdown",
  subtitle = "Itemized maritime fare, port levies, and regulatory fees",
  locale = "en-SG",
  density = "default",
  className,
}: FareTaxBreakdownProps) {
  return (
    <Card
      size={density === "compact" ? "sm" : "default"}
      data-slot="fare-tax-breakdown"
      data-density={density}
      className={cn(className)}
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ReceiptTextIcon className="size-4 text-muted-foreground" />
          <span>{title}</span>
        </CardTitle>
        <CardDescription>{subtitle}</CardDescription>
        <CardAction>
          <Badge variant="secondary">
            {TICKET_TYPE_LABELS[breakdown.ticketType]}
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-2.5">
        {breakdown.items.map((item) => (
          <div
            key={item.id}
            className="flex items-start justify-between gap-3 text-sm"
          >
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate font-medium">
                {item.label}
                {item.quantity && item.quantity > 1
                  ? ` × ${item.quantity}`
                  : ""}
              </span>
              {item.note ? (
                <span className="text-xs text-muted-foreground">
                  {item.note}
                </span>
              ) : null}
            </div>
            <span className="shrink-0 font-mono tabular-nums">
              {formatMoney(item.amount, locale)}
            </span>
          </div>
        ))}
      </CardContent>

      <Separator />

      <CardFooter className="flex-col items-stretch gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-medium">Total payable</span>
          <span className="font-mono text-lg font-semibold tabular-nums">
            {formatMoney(breakdown.total, locale)}
          </span>
        </div>

        {breakdown.collectedAtCounter?.length ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
            <span>Collected at return counter</span>
            <span className="font-mono font-medium text-foreground tabular-nums">
              {breakdown.collectedAtCounter
                .map((money) => formatMoney(money, locale))
                .join(" + ")}
            </span>
          </div>
        ) : null}
      </CardFooter>
    </Card>
  )
}
