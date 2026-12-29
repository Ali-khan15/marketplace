import type { Metadata } from "next"
import { AppPage } from "@/components/layout/app-page"
import { ListingWizard } from "@/modules/listings/wizard/listing-wizard"

export const metadata: Metadata = { title: "Create a listing" }

export default function Page() {
  return (
    <AppPage role="business">
      <ListingWizard />
    </AppPage>
  )
}
