import { cn } from "@/lib/utils"

/** Standard top band for inner pages. Leaves room for the fixed header. */
export function PageHero({
  eyebrow,
  title,
  description,
  actions,
  children,
  className,
}: {
  eyebrow?: string
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("relative border-b border-border bg-sand/50 pt-32 pb-12 sm:pt-36", className)}>
      <div className="container-page flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-3xl space-y-3">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="font-display text-5xl text-balance text-ink sm:text-6xl">{title}</h1>
          {description && <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
      </div>
      {children}
    </section>
  )
}
