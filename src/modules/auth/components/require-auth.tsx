"use client"

import { LockIcon, ShieldAlertIcon } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import { buttonVariants } from "@/components/ui/button"
import { EmptyState } from "@/components/shared/empty-state"
import { useSession } from "@/demo/hooks"
import type { Role } from "@/modules/users/types"

/**
 * Client-side guard for the demo. In production the same rule runs on the
 * server (proxy + per-request session check) so pages never render for the wrong user.
 */
export function RequireAuth({ role, children }: { role?: Role; children: React.ReactNode }) {
  const session = useSession()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!session) router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`)
  }, [session, pathname, router])

  if (!session) {
    return (
      <div className="container-page pt-36 pb-24">
        <EmptyState icon={LockIcon} title="Please sign in" description="Taking you to the sign-in page…" />
      </div>
    )
  }

  if (role && !session.roles.includes(role)) {
    const isSideRole = role === "business" || role === "investor"
    return (
      <div className="container-page pt-36 pb-24">
        <EmptyState
          icon={ShieldAlertIcon}
          title={isSideRole ? `Your account isn't set up as ${role === "business" ? "a business owner" : "an investor"} yet` : "You don't have access to this page"}
          description={
            isSideRole
              ? "One account can do both. Turn this on in your account settings, it takes a second."
              : "This area is for the Publically team."
          }
          action={
            isSideRole ? (
              <Link href="/settings" className={buttonVariants()}>Open account settings</Link>
            ) : (
              <Link href="/" className={buttonVariants({ variant: "outline" })}>Back to the homepage</Link>
            )
          }
        />
      </div>
    )
  }

  return children
}
