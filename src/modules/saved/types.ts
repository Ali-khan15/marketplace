import type { IsoDateTime } from "@/lib/format"

export interface SavedListing {
  userId: string
  listingId: string
  createdAt: IsoDateTime
}

export interface ListingView {
  userId: string
  listingId: string
  viewedAt: IsoDateTime
}
