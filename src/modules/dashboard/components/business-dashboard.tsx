"use client"

import {
  EyeIcon,
  FileTextIcon,
  MoreHorizontalIcon,
  PauseIcon,
  PencilIcon,
  PlayIcon,
  PlusIcon,
  SendIcon,
  SparklesIcon,
  StoreIcon,
  Trash2Icon,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo } from "react"
import { toast } from "sonner"
import { AppHeader, DashboardSwitcher, Panel, StatCard } from "@/components/layout/app-page"
import { BusinessLogo } from "@/components/shared/business-logo"
import { EmptyState } from "@/components/shared/empty-state"
import { ListingStatusBadge } from "@/components/shared/listing-status-badge"
import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useMyListings, useSession } from "@/demo/hooks"
import { useActions, useDemoStore } from "@/demo/store"
import { formatRelative } from "@/lib/format"
import { errorMessage } from "@/lib/utils"
import { IncomingRequests } from "@/modules/connections/components/incoming-requests"
import type { Listing } from "@/modules/listings/types"
import { ConversationPreviewList } from "@/modules/messaging/components/conversation-preview-list"
import { greeting, useScrollToTab } from "../use-scroll-to-tab"
import { ViewsChart } from "./views-chart"

export function BusinessDashboard() {
  useScrollToTab()
  const user = useSession()!
  const listings = useMyListings()
  const pending = useDemoStore((s) => s.requests.filter((r) => r.ownerId === s.sessionUserId && r.status === "pending").length)

  const stats = useMemo(() => {
    const live = listings.filter((l) => l.status === "published")
    const viewsByDay = Array.from({ length: 14 }, (_, day) => live.reduce((sum, l) => sum + (l.stats.viewsByDay[day] ?? 0), 0))
    return {
      live: live.length,
      views14: viewsByDay.reduce((a, b) => a + b, 0),
      saves: listings.reduce((sum, l) => sum + l.stats.saves, 0),
      viewsByDay,
    }
  }, [listings])

  return (
    <>
      <AppHeader
        switcher={<DashboardSwitcher current="business" roles={user.roles} />}
        eyebrow="Business dashboard"
        title={`${greeting()}, ${user.name.split(" ")[0]}`}
        description={
          listings.length
            ? `You have ${listings.length} ${listings.length === 1 ? "listing" : "listings"}${pending ? ` and ${pending} investor ${pending === 1 ? "request" : "requests"} waiting for you` : ""}.`
            : "Create your first listing to start meeting investors."
        }
        actions={
          <Link href="/listings/new" className={buttonVariants({ size: "lg" })}>
            <PlusIcon /> Create a listing
          </Link>
        }
      />
      <div className="container-page space-y-8 py-10">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Requests waiting" value={pending} hint="Reply within 48 hours" accent />
          <StatCard label="Views, 14 days" value={stats.views14.toLocaleString("en")} hint="Across live listings" />
          <StatCard label="Times saved" value={stats.saves.toLocaleString("en")} hint="Investors shortlisting you" />
          <StatCard label="Live listings" value={stats.live} hint={`${listings.length} in total`} />
        </div>

        <div className="grid gap-8 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Panel title="My listings" action={<Link href="/listings/new" className="text-sm font-medium text-gold-deep hover:underline">New listing</Link>}>
            {listings.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={StoreIcon}
                  title="No listings yet"
                  description="A guided form takes about ten minutes. Our team reviews it before it goes live."
                  action={<Link href="/listings/new" className={buttonVariants()}>Create a listing</Link>}
                />
              </div>
            ) : (
              <ListingsTable listings={listings} />
            )}
          </Panel>
          <Panel title="Views per day">
            <div className="p-6">
              <ViewsChart values={stats.viewsByDay} />
            </div>
          </Panel>
        </div>

        <div className="grid gap-8 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div id="requests" className="scroll-mt-28">
            <Panel title="Investor requests" action={pending > 0 ? <span className="text-sm text-gold-deep">{pending} waiting</span> : undefined}>
              <IncomingRequests />
            </Panel>
          </div>
          <div className="space-y-8">
            <Panel title="Messages" action={<Link href="/messages" className="text-sm font-medium text-gold-deep hover:underline">Open inbox</Link>}>
              <ConversationPreviewList />
            </Panel>
            <section className="space-y-4 rounded-2xl bg-ink p-6 text-ivory shadow-lift">
              <p className="flex items-center gap-2 text-sm font-medium text-gold">
                <SparklesIcon className="size-4" aria-hidden="true" /> AI documents
              </p>
              <p className="font-display text-2xl leading-snug">Turn your listing into a pitch deck and three-year projections.</p>
              <ul className="space-y-2 text-sm text-ivory/70">
                <li className="flex items-center gap-2"><FileTextIcon className="size-4 text-gold" aria-hidden="true" /> Pitch deck, 16 slides</li>
                <li className="flex items-center gap-2"><FileTextIcon className="size-4 text-gold" aria-hidden="true" /> Three-year financial projections</li>
              </ul>
              <Link href="/ai/assistant" className={buttonVariants({ variant: "gold", size: "sm" })}>Open the AI assistant</Link>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}

function ListingsTable({ listings }: { listings: Listing[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <caption className="sr-only">Your listings and their status</caption>
        <thead>
          <tr className="border-b border-border text-left text-xs tracking-[0.12em] text-muted-foreground uppercase">
            <th scope="col" className="px-6 py-3 font-medium">Business</th>
            <th scope="col" className="px-3 py-3 font-medium">Status</th>
            <th scope="col" className="px-3 py-3 text-right font-medium">Views</th>
            <th scope="col" className="px-3 py-3 text-right font-medium">Saved</th>
            <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {listings.map((listing) => (
            <tr key={listing.id} className="align-middle">
              <th scope="row" className="px-6 py-4 text-left font-normal">
                <div className="flex items-center gap-3">
                  <BusinessLogo logo={listing.logo} name={listing.businessName} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">{listing.businessName}</p>
                    <p className="text-xs text-muted-foreground">Updated {formatRelative(listing.updatedAt)}</p>
                    {listing.status === "rejected" && listing.rejectionReason && (
                      <p className="mt-1 max-w-xs text-xs text-destructive">{listing.rejectionReason}</p>
                    )}
                  </div>
                </div>
              </th>
              <td className="px-3 py-4"><ListingStatusBadge status={listing.status} /></td>
              <td className="px-3 py-4 text-right tabular-nums">{listing.stats.views.toLocaleString("en")}</td>
              <td className="px-3 py-4 text-right tabular-nums">{listing.stats.saves.toLocaleString("en")}</td>
              <td className="px-6 py-4 text-right"><ListingActions listing={listing} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-border px-6 py-3 text-xs text-muted-foreground">
        Statuses: Draft, Pending approval, Published, Rejected, Paused and Expired. Listings expire after 180 days and can be renewed.
      </p>
    </div>
  )
}

function ListingActions({ listing }: { listing: Listing }) {
  const router = useRouter()
  const actions = useActions()
  const run = (fn: () => void, message: string) => {
    try {
      fn()
      toast.success(message)
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={`Actions for ${listing.businessName}`} className="inline-flex size-9 items-center justify-center rounded-full hover:bg-sand">
        <MoreHorizontalIcon className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => router.push(`/businesses/${listing.slug}`)}>
            <EyeIcon /> {listing.status === "published" ? "View live listing" : "Preview"}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => router.push(`/listings/${listing.id}/edit`)}>
            <PencilIcon /> Edit
          </DropdownMenuItem>
          {(listing.status === "draft" || listing.status === "rejected") && (
            <DropdownMenuItem onClick={() => run(() => actions.listings.submitForReview(listing.id), "Sent for review. We'll email you the decision.")}>
              <SendIcon /> Submit for approval
            </DropdownMenuItem>
          )}
          {listing.status === "published" && (
            <DropdownMenuItem onClick={() => run(() => actions.listings.pause(listing.id), "Listing paused. It's hidden from search.")}>
              <PauseIcon /> Pause
            </DropdownMenuItem>
          )}
          {listing.status === "paused" && (
            <DropdownMenuItem onClick={() => run(() => actions.listings.resume(listing.id), "Listing is live again.")}>
              <PlayIcon /> Resume
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem variant="destructive" onClick={() => run(() => actions.listings.remove(listing.id), "Listing deleted.")}>
            <Trash2Icon /> Delete
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
