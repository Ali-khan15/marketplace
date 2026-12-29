"use client"

import { FlagIcon, PlusIcon, SearchIcon, StarIcon } from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { useShallow } from "zustand/react/shallow"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { BusinessLogo } from "@/components/shared/business-logo"
import { EmptyState } from "@/components/shared/empty-state"
import { ListingStatusBadge } from "@/components/shared/listing-status-badge"
import { StatusBadge } from "@/components/shared/status-badge"
import { UserAvatar } from "@/components/shared/user-avatar"
import { useActions, useDemoStore } from "@/demo/store"
import { countryName } from "@/lib/countries"
import { formatDate, formatDateTime, formatRelative } from "@/lib/format"
import { cn, errorMessage } from "@/lib/utils"
import { ROLE_LABELS } from "@/modules/users/types"

function useRun() {
  return (fn: () => void, message: string) => {
    try {
      fn()
      toast.success(message)
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }
}

const th = "px-4 py-3 text-left text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase"

export function UsersTable() {
  const actions = useActions()
  const run = useRun()
  const [users, listings, sessionUserId] = useDemoStore(useShallow((s) => [s.users, s.listings, s.sessionUserId] as const))
  const [query, setQuery] = useState("")
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return users.filter((u) => !q || `${u.name} ${u.email} ${countryName(u.countryCode)}`.toLowerCase().includes(q))
  }, [users, query])

  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <SearchIcon className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input aria-label="Search users" placeholder="Search by name, email or country" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
        <table className="w-full min-w-[760px] text-sm">
          <caption className="sr-only">Registered users</caption>
          <thead className="border-b border-border">
            <tr>
              <th scope="col" className={th}>User</th>
              <th scope="col" className={th}>Country</th>
              <th scope="col" className={th}>Roles</th>
              <th scope="col" className={th}>Listings</th>
              <th scope="col" className={th}>Joined</th>
              <th scope="col" className={th}>Status</th>
              <th scope="col" className={th}><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((user) => (
              <tr key={user.id}>
                <th scope="row" className="px-4 py-3 text-left font-normal">
                  <div className="flex items-center gap-3">
                    <UserAvatar name={user.name} src={user.avatar} size="sm" />
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                </th>
                <td className="px-4 py-3">{countryName(user.countryCode)}</td>
                <td className="px-4 py-3 text-muted-foreground">{user.roles.map((r) => ROLE_LABELS[r]).join(", ")}</td>
                <td className="px-4 py-3 tabular-nums">{listings.filter((l) => l.ownerId === user.id).length}</td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(user.createdAt)}</td>
                <td className="px-4 py-3">
                  <StatusBadge tone={user.status === "active" ? "success" : "danger"} dot>
                    {user.status === "active" ? "Active" : "Suspended"}
                  </StatusBadge>
                </td>
                <td className="px-4 py-3 text-right">
                  {user.id !== sessionUserId && (
                    <Button
                      size="xs"
                      variant={user.status === "active" ? "outline" : "secondary"}
                      onClick={() =>
                        run(
                          () => actions.admin.setUserStatus(user.id, user.status === "active" ? "suspended" : "active"),
                          user.status === "active" ? `${user.name} suspended` : `${user.name} restored`
                        )
                      }
                    >
                      {user.status === "active" ? "Suspend" : "Restore"}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function ListingsTable() {
  const actions = useActions()
  const run = useRun()
  const listings = useDemoStore((s) => s.listings)
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
      <table className="w-full min-w-[760px] text-sm">
        <caption className="sr-only">All listings</caption>
        <thead className="border-b border-border">
          <tr>
            <th scope="col" className={th}>Business</th>
            <th scope="col" className={th}>Country</th>
            <th scope="col" className={th}>Status</th>
            <th scope="col" className={`${th} text-right`}>Views</th>
            <th scope="col" className={th}>Featured</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {listings.map((listing) => (
            <tr key={listing.id}>
              <th scope="row" className="px-4 py-3 text-left font-normal">
                <Link href={`/businesses/${listing.slug}`} className="flex items-center gap-3 hover:underline">
                  <BusinessLogo logo={listing.logo} name={listing.businessName} size="sm" />
                  <span className="font-medium text-ink">{listing.businessName}</span>
                </Link>
              </th>
              <td className="px-4 py-3">{countryName(listing.countryCode)}</td>
              <td className="px-4 py-3"><ListingStatusBadge status={listing.status} /></td>
              <td className="px-4 py-3 text-right tabular-nums">{listing.stats.views.toLocaleString("en")}</td>
              <td className="px-4 py-3">
                <label className="inline-flex items-center gap-2">
                  <Switch
                    checked={listing.isFeatured}
                    disabled={listing.status !== "published"}
                    onCheckedChange={() => run(() => actions.admin.toggleFeatured(listing.id), listing.isFeatured ? "Removed from featured" : "Now featured on the homepage")}
                    aria-label={`Feature ${listing.businessName}`}
                  />
                  {listing.isFeatured && <StarIcon className="size-4 fill-gold text-gold" aria-hidden="true" />}
                </label>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function ReportsList() {
  const actions = useActions()
  const run = useRun()
  const [reports, listings, users] = useDemoStore(useShallow((s) => [s.reports, s.listings, s.users] as const))
  const grouped = useMemo(() => {
    const open = reports.filter((r) => r.status === "open")
    const map = new Map<string, typeof open>()
    for (const r of open) map.set(r.listingId, [...(map.get(r.listingId) ?? []), r])
    return [...map.entries()]
  }, [reports])

  if (grouped.length === 0) return <EmptyState icon={FlagIcon} title="No open reports" description="Reports from members appear here." />

  return (
    <ul className="space-y-4">
      {grouped.map(([listingId, items]) => {
        const listing = listings.find((l) => l.id === listingId)
        if (!listing) return null
        return (
          <li key={listingId} className="space-y-4 rounded-2xl border border-destructive/20 bg-card p-6 shadow-soft">
            <div className="flex flex-wrap items-center gap-4">
              <BusinessLogo logo={listing.logo} name={listing.businessName} size="sm" />
              <div className="flex-1">
                <Link href={`/businesses/${listing.slug}`} className="font-semibold text-ink hover:underline">{listing.businessName}</Link>
                <p className="text-xs text-muted-foreground">{items.length} {items.length === 1 ? "report" : "reports"}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="destructive" onClick={() => run(() => actions.admin.resolveReport(items[0]!.id, "remove"), "Listing removed. The owner has been told why.")}>
                  Remove listing
                </Button>
                <Button size="sm" variant="outline" onClick={() => run(() => actions.admin.resolveReport(items[0]!.id, "dismiss"), "Reports dismissed")}>
                  Dismiss
                </Button>
              </div>
            </div>
            <ul className="space-y-2">
              {items.map((r) => (
                <li key={r.id} className="rounded-xl bg-danger-soft/50 px-4 py-3 text-sm text-ink/85">
                  &ldquo;{r.reason}&rdquo;
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {users.find((u) => u.id === r.reporterId)?.name ?? "A member"} · {formatRelative(r.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        )
      })}
    </ul>
  )
}

export function CategoriesManager() {
  const actions = useActions()
  const run = useRun()
  const [categories, listings] = useDemoStore(useShallow((s) => [s.categories, s.listings] as const))
  const [name, setName] = useState("")
  return (
    <div className="space-y-5">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          run(() => actions.admin.addCategory(name), `Added “${name.trim()}”`)
          setName("")
        }}
        className="flex max-w-md gap-2"
      >
        <Input aria-label="New category name" placeholder="New category name" value={name} onChange={(e) => setName(e.target.value)} />
        <Button type="submit"><PlusIcon /> Add</Button>
      </form>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <li key={category.id} className={cn("flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3", !category.isActive && "opacity-60")}>
            <div>
              <p className="text-sm font-medium text-ink">{category.name}</p>
              <p className="text-xs text-muted-foreground">{listings.filter((l) => l.categoryId === category.id).length} listings</p>
            </div>
            <Switch
              checked={category.isActive}
              onCheckedChange={() => run(() => actions.admin.toggleCategory(category.id), category.isActive ? `Hid ${category.name}` : `Restored ${category.name}`)}
              aria-label={`Show ${category.name}`}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

export function AuditLog() {
  const [audit, users] = useDemoStore(useShallow((s) => [s.audit, s.users] as const))
  return (
    <ol className="relative space-y-0 border-l border-border pl-6">
      {audit.map((entry) => (
        <li key={entry.id} className="relative pb-6">
          <span className="absolute top-1.5 -left-[29px] size-2.5 rounded-full bg-gold ring-4 ring-ivory" aria-hidden="true" />
          <p className="text-sm text-ink">
            <span className="font-medium">{entry.action}</span> · {entry.target}
          </p>
          <p className="text-xs text-muted-foreground">
            {users.find((u) => u.id === entry.actorId)?.name ?? "Admin"} · {formatDateTime(entry.createdAt)}
          </p>
        </li>
      ))}
    </ol>
  )
}
