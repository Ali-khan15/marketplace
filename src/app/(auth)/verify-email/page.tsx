import type { Metadata } from "next"
import { BrowserOnly } from "@/components/shared/browser-only"
import { VerifyEmail } from "@/modules/auth/components/verify-email"

export const metadata: Metadata = { title: "Confirm your email" }

export default function Page() {
  return (
    <BrowserOnly fallback={<div className="h-[520px] animate-pulse rounded-2xl bg-muted/60" />}>
      <VerifyEmail />
    </BrowserOnly>
  )
}
