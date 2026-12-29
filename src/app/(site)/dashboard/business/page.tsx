import type { Metadata } from "next"
import { AppPage } from "@/components/layout/app-page"
import { BusinessDashboard } from "@/modules/dashboard/components/business-dashboard"

export const metadata: Metadata = { title: "Business dashboard" }

export default function Page() {
  return (
    <AppPage role="business">
      <BusinessDashboard />
    </AppPage>
  )
}
