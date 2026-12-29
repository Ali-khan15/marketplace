import type { Metadata } from "next"
import { BrowserOnly } from "@/components/shared/browser-only"
import { SignUpForm } from "@/modules/auth/components/sign-up-form"

export const metadata: Metadata = { title: "Create your account" }

export default function Page() {
  return (
    <BrowserOnly fallback={<div className="h-[520px] animate-pulse rounded-2xl bg-muted/60" />}>
      <SignUpForm />
    </BrowserOnly>
  )
}
