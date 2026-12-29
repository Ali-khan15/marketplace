import type { Metadata } from "next"
import { AppPage } from "@/components/layout/app-page"
import { NotificationList } from "@/modules/notifications/components/notification-list"

export const metadata: Metadata = { title: "Notifications" }

export default function Page() {
  return (
    <AppPage>
      <NotificationList />
    </AppPage>
  )
}
