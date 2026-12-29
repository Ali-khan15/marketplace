import { createId, slugify } from "@/lib/format"
import type { Listing } from "@/modules/listings/types"
import { DemoError } from "../../types"
import { notify, nowIso, requireRole, requireUser, type GetState, type SetState } from "../context"

/** The fields an owner edits in the listing wizard. Everything else is system-managed. */
export type ListingInput = Pick<
  Listing,
  | "businessName"
  | "summary"
  | "description"
  | "countryCode"
  | "city"
  | "categoryId"
  | "stage"
  | "opportunityTypes"
  | "website"
  | "funding"
  | "financials"
  | "coverImage"
  | "photos"
  | "video"
  | "documents"
  | "logo"
>

export function createListingActions(set: SetState, get: GetState) {
  function ownListing(id: string): Listing {
    const state = get()
    const user = requireRole(state, "business")
    const listing = state.listings.find((l) => l.id === id)
    if (!listing) throw new DemoError("Listing not found.", "not_found")
    if (listing.ownerId !== user.id) throw new DemoError("You can only change your own listings.", "forbidden")
    return listing
  }

  function patch(id: string, changes: Partial<Listing>) {
    set((s) => ({
      listings: s.listings.map((l) => (l.id === id ? { ...l, ...changes, updatedAt: nowIso() } : l)),
    }))
  }

  return {
    saveDraft(input: ListingInput, id?: string): string {
      const state = get()
      const user = requireRole(state, "business")
      if (id) {
        const existing = ownListing(id)
        // Editing a live listing sends it back to moderation, so approved content can't be swapped silently.
        const status = existing.status === "published" || existing.status === "rejected" ? "draft" : existing.status
        patch(id, { ...input, status })
        return id
      }
      const listingId = createId("l")
      const base = slugify(input.businessName) || "listing"
      const slug = state.listings.some((l) => l.slug === base) ? `${base}-${listingId.slice(-4)}` : base
      const listing: Listing = {
        ...input,
        id: listingId,
        slug,
        ownerId: user.id,
        status: "draft",
        socialLinks: [],
        isFeatured: false,
        stats: { views: 0, saves: 0, viewsByDay: Array(14).fill(0) },
        createdAt: nowIso(),
        updatedAt: nowIso(),
      }
      set((s) => ({ listings: [listing, ...s.listings] }))
      return listingId
    },

    submitForReview(id: string) {
      const listing = ownListing(id)
      if (!requireUser(get()).emailVerified) {
        throw new DemoError("Confirm your email address before submitting a listing.", "forbidden")
      }
      if (!listing.businessName || !listing.description || listing.funding.required.amountMinor <= 0) {
        throw new DemoError("Complete the business details and funding amount before submitting.")
      }
      patch(id, { status: "pending", submittedAt: nowIso(), rejectionReason: undefined })
      const state = get()
      set(
        notify(state, {
          userId: listing.ownerId,
          type: "listing_submitted",
          title: `${listing.businessName} sent for review`,
          body: "Our team usually reviews listings within one working day. We'll email you the decision.",
          href: "/dashboard/business",
        })
      )
    },

    pause(id: string) {
      const listing = ownListing(id)
      if (listing.status !== "published") throw new DemoError("Only live listings can be paused.")
      patch(id, { status: "paused" })
    },

    resume(id: string) {
      const listing = ownListing(id)
      if (listing.status !== "paused") throw new DemoError("Only paused listings can be resumed.")
      patch(id, { status: "published" })
    },

    remove(id: string) {
      ownListing(id)
      set((s) => ({ listings: s.listings.filter((l) => l.id !== id) }))
    },

    /** Counts one view per viewer per listing and keeps the "recently viewed" list. Owners don't inflate their own numbers. */
    recordView(listingId: string) {
      const state = get()
      const listing = state.listings.find((l) => l.id === listingId)
      if (!listing || listing.status !== "published") return
      const viewerId = state.sessionUserId
      if (viewerId === listing.ownerId) return
      const seen = viewerId ? state.views.some((v) => v.userId === viewerId && v.listingId === listingId) : false
      set((s) => ({
        views: viewerId
          ? [{ userId: viewerId, listingId, viewedAt: nowIso() }, ...s.views.filter((v) => !(v.userId === viewerId && v.listingId === listingId))]
          : s.views,
        listings: seen
          ? s.listings
          : s.listings.map((l) => {
              if (l.id !== listingId) return l
              const viewsByDay = [...l.stats.viewsByDay]
              viewsByDay[viewsByDay.length - 1] = (viewsByDay.at(-1) ?? 0) + 1
              return { ...l, stats: { ...l.stats, views: l.stats.views + 1, viewsByDay } }
            }),
      }))
    },

    toggleSave(listingId: string): boolean {
      const state = get()
      const user = requireUser(state)
      const listing = state.listings.find((l) => l.id === listingId)
      if (!listing) throw new DemoError("Listing not found.", "not_found")
      if (listing.ownerId === user.id) throw new DemoError("You can't save your own listing.")
      const isSaved = state.saved.some((s) => s.userId === user.id && s.listingId === listingId)
      const delta = isSaved ? -1 : 1
      set((s) => ({
        saved: isSaved
          ? s.saved.filter((x) => !(x.userId === user.id && x.listingId === listingId))
          : [{ userId: user.id, listingId, createdAt: nowIso() }, ...s.saved],
        listings: s.listings.map((l) =>
          l.id === listingId ? { ...l, stats: { ...l.stats, saves: Math.max(0, l.stats.saves + delta) } } : l
        ),
      }))
      return !isSaved
    },

    reportListing(listingId: string, reason: string) {
      const state = get()
      const user = requireUser(state)
      if (reason.trim().length < 10) throw new DemoError("Tell us a little more so our team can review it.")
      set((s) => ({
        reports: [
          { id: createId("rep"), listingId, reporterId: user.id, reason: reason.trim(), status: "open", createdAt: nowIso() },
          ...s.reports,
        ],
      }))
    },
  }
}
