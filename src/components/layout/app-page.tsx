"use client"

import Link from "next/link"
import { BrowserOnly } from "@/components/shared/browser-only"
import { RequireAuth } from "@/modules/auth/components/require-auth"
import type { Role } from "@/modules/users/types"
import { cn } from "@/lib/utils"

function PageSkeleton() {
  return (
    <div className="container-page space-y-6 pt-36 pb-24">
      <div className="h-12 w-1/3 animate-pulse rounded-lg bg-muted" />
      <div className="grid gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-2xl bg-muted" />
    </div>
  )
}

/** Signed-in page frame: auth guard, header band and consistent spacing. */
export function AppPage({ role, children }: { role?: Role; children: React.ReactNode }) {
  return (
    <BrowserOnly fallback={<PageSkeleton />}>
      <RequireAuth role={role}>{children}</RequireAuth>
    </BrowserOnly>
  )
}

export function AppHeader({
  eyebrow,
  title,
  description,
  actions,
  switcher,
}: {
  eyebrow?: string
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  switcher?: React.ReactNode
}) {
  return (
    <section className="border-b border-border bg-sand/50 pt-28 pb-10 sm:pt-32">
      <div className="container-page space-y-6">
        {switcher}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h1 className="font-display text-4xl text-ink sm:text-5xl">{title}</h1>
            {description && <p className="max-w-2xl text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
        </div>
      </div>
    </section>
  )
}

/** Lets an account that is both owner and investor jump between its two dashboards. */
export function DashboardSwitcher({ current, roles }: { current: "business" | "investor"; roles: Role[] }) {
  if (!(roles.includes("business") && roles.includes("investor"))) return null
  const items = [
    { key: "business", href: "/dashboard/business", label: "My businesses" },
    { key: "investor", href: "/dashboard/investor", label: "My investments" },
  ] as const
  return (
    <nav aria-label="Dashboard" className="inline-flex rounded-full border border-border bg-card p-1 shadow-soft">
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          aria-current={current === item.key ? "page" : undefined}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
            current === item.key ? "bg-ink text-ivory" : "text-muted-foreground hover:text-ink"
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}

export function StatCard({ label, value, hint, accent }: { label: string; value: React.ReactNode; hint?: string; accent?: boolean }) {
  return (
    <div className={cn("rounded-2xl border p-5 shadow-soft", accent ? "border-transparent bg-ink text-ivory" : "border-border bg-card")}>
      <p className={cn("text-xs font-medium tracking-[0.14em] uppercase", accent ? "text-gold" : "text-muted-foreground")}>{label}</p>
      <p className="mt-2 font-display text-4xl tabular-nums">{value}</p>
      {hint && <p className={cn("mt-1 text-xs", accent ? "text-ivory/60" : "text-muted-foreground")}>{hint}</p>}
    </div>
  )
}

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("overflow-hidden rounded-2xl border border-border bg-card shadow-soft", className)}>
      <div className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
        <h2 className="font-semibold text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}
