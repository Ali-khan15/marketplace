"use client"

import { BookmarkIcon, CompassIcon, SendIcon, SparklesIcon } from "lucide-react"
import Link from "next/link"
import { useMemo } from "react"
import { toast } from "sonner"
import { useShallow } from "zustand/react/shallow"
import { AppHeader, DashboardSwitcher, Panel, StatCard } from "@/components/layout/app-page"
import { BusinessLogo } from "@/components/shared/business-logo"
import { EmptyState } from "@/components/shared/empty-state"
import { StatusBadge, type BadgeTone } from "@/components/shared/status-badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { useRecentlyViewed, useSavedListings, useSession, useUnreadMessageCount } from "@/demo/hooks"
import { useActions, useDemoStore } from "@/demo/store"
import { countryName } from "@/lib/countries"
import { formatDate, formatRelative } from "@/lib/format"
import { errorMessage } from "@/lib/utils"
import { INTENT_SHORT_LABELS, type ConnectionStatus } from "@/modules/connections/types"
import { ListingCard } from "@/modules/listings/components/listing-card"
import { ConversationPreviewList } from "@/modules/messaging/components/conversation-preview-list"
import { greeting, useScrollToTab } from "../use-scroll-to-tab"

const STATUS: Record<ConnectionStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: "Waiting", tone: "warning" },
  accepted: { label: "Accepted", tone: "success" },
  declined: { label: "Declined", tone: "neutral" },
  withdrawn: { label: "Withdrawn", tone: "neutral" },
}

export function InvestorDashboard() {
  useScrollToTab()
  const user = useSession()!
  const saved = useSavedListings()
  const recent = useRecentlyViewed(5)
  const unread = useUnreadMessageCount()
  const actions = useActions()
  const [userId, requests, listings] = useDemoStore(useShallow((s) => [s.sessionUserId, s.requests, s.listings] as const))
  const sent = useMemo(
    () => requests.filter((r) => r.investorId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [requests, userId]
  )
  const accepted = sent.filter((r) => r.status === "accepted").length

  return (
    <>
      <AppHeader
        switcher={<DashboardSwitcher current="investor" roles={user.roles} />}
        eyebrow="Investor dashboard"
        title={`${greeting()}, ${user.name.split(" ")[0]}`}
        description="Everything here is free. You only pay if you choose an AI analysis."
        actions={
          <Link href="/discover" className={buttonVariants({ size: "lg" })}>
            <CompassIcon /> Discover businesses
          </Link>
        }
      />
      <div className="container-page space-y-8 py-10">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Saved" value={saved.length} hint="On your shortlist" accent />
          <StatCard label="Requests sent" value={sent.length} hint="To business owners" />
          <StatCard label="Accepted" value={accepted} hint="Owners who want to talk" />
          <StatCard label="Unread messages" value={unread} hint="Across all conversations" />
        </div>

        <section id="saved" className="scroll-mt-28 space-y-5">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl text-ink">Saved businesses</h2>
            <Link href="/discover" className="text-sm font-medium text-gold-deep hover:underline">Find more</Link>
          </div>
          {saved.length === 0 ? (
            <EmptyState
              icon={BookmarkIcon}
              title="Your shortlist is empty"
              description="Tap the bookmark on any listing to keep it here."
              action={<Link href="/discover" className={buttonVariants()}>Browse opportunities</Link>}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {saved.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </section>

        <div className="grid gap-8 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div id="requests" className="scroll-mt-28">
            <Panel title="Requests you sent">
              {sent.length === 0 ? (
                <div className="p-6">
                  <EmptyState icon={SendIcon} title="No requests yet" description="Open a listing and choose “Contact the owner”." />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-sm">
                    <caption className="sr-only">Connection requests you have sent</caption>
                    <thead>
                      <tr className="border-b border-border text-left text-xs tracking-[0.12em] text-muted-foreground uppercase">
                        <th scope="col" className="px-6 py-3 font-medium">Business</th>
                        <th scope="col" className="px-3 py-3 font-medium">You asked about</th>
                        <th scope="col" className="px-3 py-3 font-medium">Sent</th>
                        <th scope="col" className="px-3 py-3 font-medium">Answer</th>
                        <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {sent.map((request) => {
                        const listing = listings.find((l) => l.id === request.listingId)
                        if (!listing) return null
                        return (
                          <tr key={request.id}>
                            <th scope="row" className="px-6 py-4 text-left font-normal">
                              <Link href={`/businesses/${listing.slug}`} className="flex items-center gap-3 hover:underline">
                                <BusinessLogo logo={listing.logo} name={listing.businessName} size="sm" />
                                <span className="font-medium text-ink">{listing.businessName}</span>
                              </Link>
                            </th>
                            <td className="px-3 py-4">{INTENT_SHORT_LABELS[request.intent]}</td>
                            <td className="px-3 py-4 text-muted-foreground">{formatDate(request.createdAt)}</td>
                            <td className="px-3 py-4">
                              <StatusBadge tone={STATUS[request.status].tone} dot>{STATUS[request.status].label}</StatusBadge>
                            </td>
                            <td className="px-6 py-4 text-right">
                              {request.status === "accepted" && (
                                <Link href={`/messages?c=${request.conversationId}`} className={buttonVariants({ size: "xs", variant: "outline" })}>
                                  Message
                                </Link>
                              )}
                              {request.status === "pending" && (
                                <Button
                                  size="xs"
                                  variant="ghost"
                                  onClick={() => {
                                    try {
                                      actions.connections.withdrawRequest(request.id)
                                      toast.success("Request withdrawn")
                                    } catch (error) {
                                      toast.error(errorMessage(error))
                                    }
                                  }}
                                >
                                  Withdraw
                                </Button>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
          </div>
          <div className="space-y-8">
            <Panel title="Messages" action={<Link href="/messages" className="text-sm font-medium text-gold-deep hover:underline">Open inbox</Link>}>
              <ConversationPreviewList />
            </Panel>
            <Panel title="Recently viewed">
              {recent.length === 0 ? (
                <p className="p-6 text-sm text-muted-foreground">Listings you open will appear here.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {recent.map((listing) => (
                    <li key={listing.id}>
                      <Link href={`/businesses/${listing.slug}`} className="flex items-center gap-3 px-6 py-3.5 hover:bg-sand/50">
                        <BusinessLogo logo={listing.logo} name={listing.businessName} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-ink">{listing.businessName}</span>
                          <span className="block text-xs text-muted-foreground">
                            {listing.city}, {countryName(listing.countryCode)}
                          </span>
                        </span>
                        <span className="text-xs text-muted-foreground">{formatRelative(listing.updatedAt)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
            <section className="space-y-3 rounded-2xl bg-ink p-6 text-ivory shadow-lift">
              <p className="flex items-center gap-2 text-sm font-medium text-gold">
                <SparklesIcon className="size-4" aria-hidden="true" /> AI analyses
              </p>
              <p className="text-sm leading-relaxed text-ivory/75">
                Get strengths, risks, missing information and questions to ask for any listing.
              </p>
              <Link href="/ai/analyst" className={buttonVariants({ variant: "gold", size: "sm" })}>See a sample report</Link>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}
