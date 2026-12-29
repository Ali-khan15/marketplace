import { approximately } from "@/lib/fx"
import { formatMoney, type Money } from "@/lib/money"
import { cn } from "@/lib/utils"

interface MoneyTextProps {
  value: Money
  /** Show "≈ USD …" underneath when the amount is in another currency. */
  showApprox?: boolean
  compact?: boolean
  className?: string
  approxClassName?: string
}

export function MoneyText({ value, showApprox = false, compact = false, className, approxClassName }: MoneyTextProps) {
  const approx = showApprox ? approximately(value) : null
  return (
    <span className="inline-flex flex-col">
      <span className={cn("tabular-nums", className)}>{formatMoney(value, { compact })}</span>
      {approx && (
        <span className={cn("text-xs text-muted-foreground tabular-nums", approxClassName)}>
          ≈ {formatMoney(approx, { compact })}
        </span>
      )}
    </span>
  )
}
