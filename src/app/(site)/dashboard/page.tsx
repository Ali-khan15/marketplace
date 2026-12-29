"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { AppPage } from "@/components/layout/app-page"
import { useSession } from "@/demo/hooks"
import { homeFor } from "@/modules/auth/redirects"

function RedirectHome() {
  const user = useSession()
  const router = useRouter()
  useEffect(() => {
    if (user) router.replace(homeFor(user))
  }, [user, router])
  return null
}

export default function DashboardIndex() {
  return (
    <AppPage>
      <RedirectHome />
    </AppPage>
  )
}
