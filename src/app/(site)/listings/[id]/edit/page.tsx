"use client"

import { useParams } from "next/navigation"
import { AppPage } from "@/components/layout/app-page"
import { ListingWizard } from "@/modules/listings/wizard/listing-wizard"

function EditListing() {
  const { id } = useParams<{ id: string }>()
  return <ListingWizard key={id} listingId={id} />
}

export default function Page() {
  return (
    <AppPage role="business">
      <EditListing />
    </AppPage>
  )
}
