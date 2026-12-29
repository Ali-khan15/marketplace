import type { Metadata } from "next"
import { BrowserOnly } from "@/components/shared/browser-only"
import { SignInForm } from "@/modules/auth/components/sign-in-form"

export const metadata: Metadata = { title: "Sign in" }

export default function Page() {
  return (
    <BrowserOnly fallback={<div className="h-[520px] animate-pulse rounded-2xl bg-muted/60" />}>
      <SignInForm />
    </BrowserOnly>
  )
}
