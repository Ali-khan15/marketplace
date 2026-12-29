import type { Metadata } from "next"
import { AppPage } from "@/components/layout/app-page"
import { AdminConsole } from "@/modules/moderation/components/admin-console"

export const metadata: Metadata = { title: "Admin console" }

export default function Page() {
  return (
    <AppPage role="admin">
      <AdminConsole />
    </AppPage>
  )
}
