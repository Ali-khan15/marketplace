import { cn } from "@/lib/utils"

/** Fourteen-day bar chart. Values are already per day, oldest first. */
export function ViewsChart({ values, className }: { values: number[]; className?: string }) {
  const max = Math.max(...values, 1)
  const total = values.reduce((a, b) => a + b, 0)
  const last = values.at(-1) ?? 0
  return (
    <figure className={cn("space-y-3", className)}>
      <div className="flex h-40 items-end gap-1.5" role="img" aria-label={`Listing views over 14 days, ${total} in total, ${last} yesterday`}>
        {values.map((value, i) => (
          <div
            key={i}
            title={`${value} views`}
            className={cn("flex-1 rounded-t-md transition-colors", i === values.length - 1 ? "bg-gold" : "bg-ink/80 hover:bg-ink")}
            style={{ height: `${Math.max((value / max) * 100, 3)}%` }}
          />
        ))}
      </div>
      <figcaption className="flex justify-between text-xs text-muted-foreground">
        <span>14 days ago</span>
        <span>
          Today · <span className="font-medium text-ink tabular-nums">{last}</span> views
        </span>
      </figcaption>
    </figure>
  )
}
