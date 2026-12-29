"use client"

import { usePublishedListings } from "@/demo/hooks"
import { ListingCard } from "@/modules/listings/components/listing-card"

export function FeaturedListings({ limit = 3 }: { limit?: number }) {
  const listings = usePublishedListings()
  const featured = [...listings]
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.stats.views - a.stats.views)
    .slice(0, limit)

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {featured.map((listing, index) => (
        <ListingCard key={listing.id} listing={listing} priority={index === 0} />
      ))}
    </div>
  )
}
