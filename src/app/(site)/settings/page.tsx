import type { Metadata } from "next"
import { AppPage } from "@/components/layout/app-page"
import { AccountSettings } from "@/modules/users/components/account-settings"

export const metadata: Metadata = { title: "Account settings" }

export default function Page() {
  return (
    <AppPage>
      <AccountSettings />
    </AppPage>
  )
}
