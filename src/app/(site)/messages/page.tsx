import type { Metadata } from "next"
import { AppPage } from "@/components/layout/app-page"
import { Inbox } from "@/modules/messaging/components/inbox"

export const metadata: Metadata = { title: "Messages" }

export default function Page() {
  return (
    <AppPage>
      <Inbox />
    </AppPage>
  )
}
