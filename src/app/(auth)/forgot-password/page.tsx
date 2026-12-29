import type { Metadata } from "next"
import { BrowserOnly } from "@/components/shared/browser-only"
import { ForgotPasswordForm } from "@/modules/auth/components/forgot-password-form"

export const metadata: Metadata = { title: "Reset your password" }

export default function Page() {
  return (
    <BrowserOnly fallback={<div className="h-[520px] animate-pulse rounded-2xl bg-muted/60" />}>
      <ForgotPasswordForm />
    </BrowserOnly>
  )
}
