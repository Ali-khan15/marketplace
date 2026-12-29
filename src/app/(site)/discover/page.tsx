import type { Metadata } from "next"
import { BrowserOnly } from "@/components/shared/browser-only"
import { PageHero } from "@/components/shared/page-hero"
import { ListingCardSkeleton } from "@/modules/listings/components/listing-card"
import { DiscoverView } from "@/modules/discovery/components/discover-view"

export const metadata: Metadata = {
  title: "Discover businesses",
  description: "Search investment, partnership, franchise and acquisition opportunities from around the world.",
}

export default function DiscoverPage() {
  return (
    <>
      <PageHero
        eyebrow="Marketplace"
        title="Discover businesses"
        description="Browse, search and save every opportunity for free. Contact the owner when something catches your eye."
      />
      <BrowserOnly
        fallback={
          <div className="container-page grid gap-6 py-12 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <DiscoverView />
      </BrowserOnly>
    </>
  )
}
