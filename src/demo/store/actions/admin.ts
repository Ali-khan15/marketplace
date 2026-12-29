import { createId, slugify } from "@/lib/format"
import { DemoError } from "../../types"
import { audit, notify, nowIso, requireRole, type GetState, type SetState } from "../context"

const LISTING_LIFETIME_DAYS = 180

export function createAdminActions(set: SetState, get: GetState) {
  function findListing(id: string) {
    const listing = get().listings.find((l) => l.id === id)
    if (!listing) throw new DemoError("Listing not found.", "not_found")
    return listing
  }

  return {
    approveListing(id: string) {
      const admin = requireRole(get(), "admin")
      const listing = findListing(id)
      if (listing.status !== "pending") throw new DemoError("Only pending listings can be approved.")
      const now = nowIso()
      const expiresAt = new Date(Date.now() + LISTING_LIFETIME_DAYS * 86_400_000).toISOString()
      const state = get()
      const next = {
        ...state,
        listings: state.listings.map((l) =>
          l.id === id ? { ...l, status: "published" as const, publishedAt: now, expiresAt, updatedAt: now } : l
        ),
      }
      set({
        listings: next.listings,
        ...audit(next, admin.id, "Approved listing", listing.businessName),
        ...notify(next, {
          userId: listing.ownerId,
          type: "listing_approved",
          title: `${listing.businessName} is live`,
          body: "Your listing passed review and is now visible to investors worldwide.",
          href: `/businesses/${listing.slug}`,
        }),
      })
    },

    rejectListing(id: string, reason: string) {
      const admin = requireRole(get(), "admin")
      const listing = findListing(id)
      if (reason.trim().length < 5) throw new DemoError("Give the owner a reason so they can fix the listing.")
      const state = get()
      const next = {
        ...state,
        listings: state.listings.map((l) =>
          l.id === id ? { ...l, status: "rejected" as const, rejectionReason: reason.trim(), updatedAt: nowIso() } : l
        ),
      }
      set({
        listings: next.listings,
        ...audit(next, admin.id, "Rejected listing", listing.businessName),
        ...notify(next, {
          userId: listing.ownerId,
          type: "listing_rejected",
          title: `${listing.businessName} needs changes`,
          body: reason.trim(),
          href: `/listings/${listing.id}/edit`,
        }),
      })
    },

    toggleFeatured(id: string) {
      const admin = requireRole(get(), "admin")
      const listing = findListing(id)
      set((s) => ({
        listings: s.listings.map((l) => (l.id === id ? { ...l, isFeatured: !l.isFeatured } : l)),
        ...audit(s, admin.id, listing.isFeatured ? "Removed from featured" : "Featured listing", listing.businessName),
      }))
    },

    resolveReport(reportId: string, action: "remove" | "dismiss") {
      const admin = requireRole(get(), "admin")
      const report = get().reports.find((r) => r.id === reportId)
      if (!report) throw new DemoError("Report not found.", "not_found")
      const listing = findListing(report.listingId)
      set((s) => {
        const related = (r: (typeof s.reports)[number]) => r.listingId === report.listingId && r.status === "open"
        return {
          reports: s.reports.map((r) => (related(r) ? { ...r, status: action === "remove" ? "actioned" : "dismissed" } : r)),
          listings:
            action === "remove"
              ? s.listings.map((l) =>
                  l.id === listing.id
                    ? { ...l, status: "rejected" as const, isFeatured: false, rejectionReason: "Removed after review: breaches listing rules." }
                    : l
                )
              : s.listings,
          ...audit(s, admin.id, action === "remove" ? "Removed listing after reports" : "Dismissed reports", listing.businessName),
        }
      })
    },

    setUserStatus(userId: string, status: "active" | "suspended") {
      const admin = requireRole(get(), "admin")
      if (userId === admin.id) throw new DemoError("You can't suspend your own account.")
      const target = get().users.find((u) => u.id === userId)
      if (!target) throw new DemoError("User not found.", "not_found")
      set((s) => ({
        users: s.users.map((u) => (u.id === userId ? { ...u, status } : u)),
        ...audit(s, admin.id, status === "suspended" ? "Suspended user" : "Restored user", target.name),
      }))
    },

    addCategory(name: string) {
      const admin = requireRole(get(), "admin")
      const clean = name.trim()
      if (clean.length < 2) throw new DemoError("Category name is too short.")
      if (get().categories.some((c) => c.name.toLowerCase() === clean.toLowerCase())) {
        throw new DemoError("That category already exists.")
      }
      set((s) => ({
        categories: [...s.categories, { id: createId("cat"), name: clean, slug: slugify(clean), isActive: true }],
        ...audit(s, admin.id, "Added category", clean),
      }))
    },

    toggleCategory(id: string) {
      const admin = requireRole(get(), "admin")
      const category = get().categories.find((c) => c.id === id)
      if (!category) throw new DemoError("Category not found.", "not_found")
      set((s) => ({
        categories: s.categories.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c)),
        ...audit(s, admin.id, category.isActive ? "Hid category" : "Restored category", category.name),
      }))
    },
  }
}
