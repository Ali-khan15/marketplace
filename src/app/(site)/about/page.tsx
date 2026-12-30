import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { PageHero } from "@/components/shared/page-hero"
import { buttonVariants } from "@/components/ui/button"
import { siteConfig } from "@/config/site"

export const metadata: Metadata = { title: "About" }

const PRINCIPLES = [
  ["Open to everyone", "Investment opportunities shouldn't be reserved for venture capital. Anyone can browse, save and contact owners for free."],
  ["Global from day one", "Every country, every currency. Amounts stay in the owner's currency with a conversion beside them."],
  ["A connector, not a broker", "We introduce people. We never collect, hold or transfer investment money, and we don't take a cut of deals."],
  ["Honest by design", "Owner figures are labelled as such. AI estimates are labelled as estimates. Nothing is presented as verified when it isn't."],
] as const

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About Publically" title="Good businesses deserve good investors" description={siteConfig.description} />
      <section className="py-20">
        <div className="container-page grid gap-14 lg:grid-cols-2 lg:items-center">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-lift">
            <Image src="/images/site/team.jpg" alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="space-y-8">
            <h2 className="font-display text-4xl text-ink sm:text-5xl">What we believe</h2>
            <dl className="space-y-6">
              {PRINCIPLES.map(([title, body]) => (
                <div key={title} className="space-y-1.5 border-l-2 border-gold pl-5">
                  <dt className="font-semibold text-ink">{title}</dt>
                  <dd className="leading-relaxed text-muted-foreground">{body}</dd>
                </div>
              ))}
            </dl>
            <Link href="/contact" className={buttonVariants({ size: "lg" })}>Get in touch</Link>
          </div>
        </div>
      </section>
    </>
  )
}
