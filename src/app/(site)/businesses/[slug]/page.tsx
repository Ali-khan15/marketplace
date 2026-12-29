import { BrowserOnly } from "@/components/shared/browser-only"
import { ListingDetailView } from "@/modules/listings/components/listing-detail"

function DetailSkeleton() {
  return (
    <div className="pt-[72px]">
      <div className="h-[480px] animate-pulse bg-ink" />
      <div className="container-page grid gap-12 pt-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <div className="h-14 w-2/3 animate-pulse rounded-lg bg-muted" />
          <div className="h-24 animate-pulse rounded-lg bg-muted" />
        </div>
        <div className="h-96 animate-pulse rounded-2xl bg-muted" />
      </div>
    </div>
  )
}

export default function BusinessPage() {
  return (
    <BrowserOnly fallback={<DetailSkeleton />}>
      <ListingDetailView />
    </BrowserOnly>
  )
}
