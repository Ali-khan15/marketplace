"use client"

import { CheckCircle2Icon, MailCheckIcon } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { useSession } from "@/demo/hooks"
import { useActions } from "@/demo/store"
import { homeFor, safeNext } from "../redirects"

export function VerifyEmail() {
  const router = useRouter()
  const next = safeNext(useSearchParams().get("next"))
  const session = useSession()
  const actions = useActions()

  if (!session) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-5xl text-ink">Check your inbox</h1>
        <p className="text-muted-foreground">Sign in to resend your confirmation email.</p>
        <Link href="/sign-in" className={buttonVariants()}>Sign in</Link>
      </div>
    )
  }

  if (session.emailVerified) {
    return (
      <div className="space-y-6">
        <CheckCircle2Icon className="size-12 text-success" aria-hidden="true" />
        <h1 className="font-display text-5xl text-ink">Email confirmed</h1>
        <Link href={next ?? homeFor(session)} className={buttonVariants({ size: "lg" })}>Continue</Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-gold-soft text-gold-deep">
        <MailCheckIcon className="size-7" aria-hidden="true" />
      </span>
      <div className="space-y-3">
        <h1 className="font-display text-5xl text-ink">Confirm your email</h1>
        <p className="leading-relaxed text-muted-foreground">
          We sent a confirmation link to <strong className="font-medium text-ink">{session.email}</strong>. It expires in
          24 hours. You can browse while you wait, but you&rsquo;ll need to confirm before contacting owners or publishing.
        </p>
      </div>
      <div className="space-y-3 rounded-2xl border border-dashed border-gold/50 bg-gold-soft/40 p-5">
        <p className="text-sm text-ink">
          <strong className="font-medium">Demo:</strong> no real email is sent. Use the button below to act as if you
          clicked the link.
        </p>
        <Button
          size="lg"
          className="w-full"
          onClick={() => {
            actions.auth.verifyEmail()
            toast.success("Email confirmed. Your account is ready.")
            router.push(next ?? homeFor(session))
          }}
        >
          Open the confirmation link
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Didn&rsquo;t get it?{" "}
        <button type="button" className="font-medium text-gold-deep underline-offset-4 hover:underline" onClick={() => toast.success("We sent a new link.")}>
          Resend the email
        </button>
      </p>
    </div>
  )
}
