import type { Metadata } from "next"
import { AppPage } from "@/components/layout/app-page"
import { InvestorDashboard } from "@/modules/dashboard/components/investor-dashboard"

export const metadata: Metadata = { title: "Investor dashboard" }

export default function Page() {
  return (
    <AppPage role="investor">
      <InvestorDashboard />
    </AppPage>
  )
}
