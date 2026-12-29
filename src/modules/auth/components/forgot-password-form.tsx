"use client"

import { ArrowLeftIcon, MailIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormField } from "@/components/shared/form-field"

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState(false)

  if (sent) {
    return (
      <div className="space-y-6">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-gold-soft text-gold-deep">
          <MailIcon className="size-7" aria-hidden="true" />
        </span>
        <h1 className="font-display text-5xl text-ink">Check your email</h1>
        {/* Same message whether or not the account exists, so emails can't be probed. */}
        <p className="leading-relaxed text-muted-foreground">
          If an account exists for <strong className="font-medium text-ink">{email}</strong>, we&rsquo;ve sent a link to
          reset your password. The link expires in one hour and can be used once.
        </p>
        <Link href="/sign-in" className="inline-flex items-center gap-2 text-sm font-medium text-gold-deep">
          <ArrowLeftIcon className="size-4" /> Back to sign in
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <h1 className="font-display text-5xl text-ink">Reset your password</h1>
        <p className="text-muted-foreground">Enter the email you signed up with and we&rsquo;ll send you a reset link.</p>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (email.includes("@")) setSent(true)
        }}
        className="space-y-5"
      >
        <FormField id="email" label="Email">
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </FormField>
        <Button type="submit" size="lg" className="w-full">Send reset link</Button>
      </form>
      <Link href="/sign-in" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-ink">
        <ArrowLeftIcon className="size-4" /> Back to sign in
      </Link>
    </div>
  )
}
