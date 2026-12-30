import { ArrowRightIcon, EyeOffIcon, FileCheck2Icon, HandshakeIcon, MessageSquareIcon, SearchIcon, ShieldCheckIcon, UserPlusIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { PageHero } from "@/components/shared/page-hero"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = { title: "How it works" }

const JOURNEY = [
  { icon: UserPlusIcon, title: "Create one account", body: "Choose whether you want to list, invest, or both. Confirm your email and you're in." },
  { icon: FileCheck2Icon, title: "Businesses submit a listing", body: "A guided five-step form covers the business, the opportunity, the numbers and the pitch." },
  { icon: ShieldCheckIcon, title: "Our team reviews it", body: "A person checks every listing before it goes public. Misleading claims, such as guaranteed returns, are rejected." },
  { icon: SearchIcon, title: "Investors discover it", body: "Search by country, industry, stage, ticket size, revenue and equity. Saving and contacting are free." },
  { icon: HandshakeIcon, title: "The owner decides", body: "Investors send a request with their intent. The owner accepts the people they want to talk to." },
  { icon: MessageSquareIcon, title: "You talk directly", body: "Accepted connections open a private conversation and unlock documents the owner chose to share." },
]

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title="From first look to first conversation"
        description="Publically is a connection platform. You agree terms directly with each other. We never collect, hold or transfer investment money."
      />
      <section className="py-20">
        <div className="container-page">
          <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {JOURNEY.map(({ icon: Icon, title, body }, index) => (
              <li key={title} className="relative space-y-4 rounded-3xl border border-border bg-card p-8 shadow-soft">
                <span className="absolute top-8 right-8 font-display text-5xl text-gold/40">{String(index + 1).padStart(2, "0")}</span>
                <span className="flex size-12 items-center justify-center rounded-xl bg-ink text-gold">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h2 className="text-lg font-semibold text-ink">{title}</h2>
                <p className="leading-relaxed text-muted-foreground">{body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-16 grid gap-6 rounded-3xl bg-ink p-10 text-ivory md:grid-cols-[1fr_auto] md:items-center sm:p-14">
            <div className="space-y-3">
              <EyeOffIcon className="size-8 text-gold" aria-hidden="true" />
              <h2 className="font-display text-4xl">Private by default</h2>
              <p className="max-w-2xl text-ivory/70">
                Email addresses, phone numbers and sensitive documents are never public. Owners decide who sees what, and
                every permission is checked on our servers, not just in the browser.
              </p>
            </div>
            <Link href="/discover" className={buttonVariants({ variant: "gold", size: "lg" })}>
              Start exploring <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
