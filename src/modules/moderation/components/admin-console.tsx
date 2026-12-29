"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useMemo } from "react"
import { useShallow } from "zustand/react/shallow"
import { AppHeader, StatCard } from "@/components/layout/app-page"
import { useDemoStore } from "@/demo/store"
import { cn } from "@/lib/utils"
import { ApprovalQueue } from "./approval-queue"
import { AuditLog, CategoriesManager, ListingsTable, ReportsList, UsersTable } from "./admin-tables"

const TABS = [
  { key: "approvals", label: "Approvals" },
  { key: "listings", label: "Listings" },
  { key: "users", label: "Users" },
  { key: "reports", label: "Reports" },
  { key: "categories", label: "Categories" },
  { key: "audit", label: "Audit log" },
] as const
type TabKey = (typeof TABS)[number]["key"]

export function AdminConsole() {
  const router = useRouter()
  const pathname = usePathname()
  const requested = useSearchParams().get("tab")
  const tab: TabKey = TABS.some((t) => t.key === requested) ? (requested as TabKey) : "approvals"
  const [listings, users, reports, requests, messages] = useDemoStore(
    useShallow((s) => [s.listings, s.users, s.reports, s.requests, s.messages] as const)
  )

  const stats = useMemo(
    () => ({
      pending: listings.filter((l) => l.status === "pending").length,
      live: listings.filter((l) => l.status === "published").length,
      users: users.length,
      reports: reports.filter((r) => r.status === "open").length,
      requests: requests.length,
      accepted: requests.filter((r) => r.status === "accepted").length,
      messages: messages.length,
      countries: new Set(listings.filter((l) => l.status === "published").map((l) => l.countryCode)).size,
    }),
    [listings, users, reports, requests, messages]
  )
  const badge: Partial<Record<TabKey, number>> = { approvals: stats.pending, reports: stats.reports }

  return (
    <>
      <AppHeader eyebrow="Admin console" title="Marketplace operations" description="Review listings, keep the marketplace safe, and manage categories." />
      <div className="container-page space-y-8 py-10">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Listings to review" value={stats.pending} hint="Oldest first" accent />
          <StatCard label="Live listings" value={stats.live} hint={`In ${stats.countries} countries`} />
          <StatCard label="Registered users" value={stats.users} hint="Owners and investors" />
          <StatCard label="Connections" value={stats.requests} hint={`${stats.accepted} accepted · ${stats.messages} messages`} />
        </div>

        <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-4 text-sm text-muted-foreground">
          <strong className="font-medium text-ink">Payments and AI usage</strong> arrive with Phase 2 and 3. Revenue shown here
          will only ever be fees for Publically&rsquo;s own services. Investment money never passes through the platform.
        </div>

        <div className="space-y-6">
          <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto border-b border-border">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                aria-current={tab === t.key ? "page" : undefined}
                onClick={() => router.replace(`${pathname}?tab=${t.key}`, { scroll: false })}
                className={cn(
                  "relative inline-flex shrink-0 items-center gap-2 px-4 py-3 text-sm font-medium transition-colors",
                  tab === t.key ? "text-ink after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:bg-gold" : "text-muted-foreground hover:text-ink"
                )}
              >
                {t.label}
                {!!badge[t.key] && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1.5 text-[11px] font-semibold text-ink">{badge[t.key]}</span>
                )}
              </button>
            ))}
          </nav>
          {tab === "approvals" && <ApprovalQueue />}
          {tab === "listings" && <ListingsTable />}
          {tab === "users" && <UsersTable />}
          {tab === "reports" && <ReportsList />}
          {tab === "categories" && <CategoriesManager />}
          {tab === "audit" && <AuditLog />}
        </div>
      </div>
    </>
  )
}
