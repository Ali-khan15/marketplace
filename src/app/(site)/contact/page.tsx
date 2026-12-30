import { MailIcon, ShieldAlertIcon } from "lucide-react"
import type { Metadata } from "next"
import { PageHero } from "@/components/shared/page-hero"
import { ContactForm } from "./contact-form"

export const metadata: Metadata = { title: "Contact" }

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title="We'd like to hear from you" description="Questions about listing, investing or anything on the platform." />
      <section className="py-20">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div className="space-y-8">
            <div className="flex gap-4">
              <MailIcon className="mt-1 size-5 shrink-0 text-gold-deep" aria-hidden="true" />
              <div>
                <p className="font-semibold text-ink">General enquiries</p>
                <p className="text-muted-foreground">Use the form and we&rsquo;ll reply within two working days.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <ShieldAlertIcon className="mt-1 size-5 shrink-0 text-gold-deep" aria-hidden="true" />
              <div>
                <p className="font-semibold text-ink">Something looks wrong?</p>
                <p className="text-muted-foreground">
                  Use &ldquo;Report this listing&rdquo; on any business page. Our trust team reviews every report.
                </p>
              </div>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  )
}
