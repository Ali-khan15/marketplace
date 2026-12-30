import { CheckIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { PageHero } from "@/components/shared/page-hero"
import { buttonVariants } from "@/components/ui/button"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Pricing", description: "Free for investors. A small fee for businesses to list." }

interface Plan {
  name: string
  price: string
  unit: string
  features: string[]
  cta: { label: string; href: string }
  highlight?: boolean
}

const INVESTOR_PLANS: Plan[] = [
  {
    name: "Free",
    price: "USD 0",
    unit: "Always",
    features: ["Browse and filter every listing", "Watch video pitches", "Save businesses", "Contact owners directly"],
    cta: { label: "Create a free account", href: "/sign-up" },
  },
  {
    name: "AI analysis",
    price: "USD 5–15",
    unit: "Per report",
    features: ["Business and financial analysis", "Risks and missing information", "Compare businesses side by side", "Downloadable report"],
    cta: { label: "See a sample report", href: "/ai/analyst" },
    highlight: true,
  },
]

const BUSINESS_PLANS: Plan[] = [
  {
    name: "Basic listing",
    price: "USD 5–10",
    unit: "Per listing",
    features: ["Full business profile", "Video pitch", "Investor connection requests", "Basic listing analytics"],
    cta: { label: "List your business", href: "/listings/new" },
  },
  {
    name: "Featured listing",
    price: "USD 15–25",
    unit: "Per listing",
    features: ["Everything in Basic", "Shown first in search", "Shown on the homepage", "Featured label"],
    cta: { label: "Choose Featured", href: "/listings/new" },
  },
  {
    name: "Complete AI package",
    price: "USD 40–60",
    unit: "One payment",
    features: ["AI business profile writing", "Pitch deck, PowerPoint or PDF", "Three-year projections", "Equity guidance and business plan"],
    cta: { label: "Preview the AI tools", href: "/ai/assistant" },
    highlight: true,
  },
]

function PlanCard({ plan }: { plan: Plan }) {
  return (
    <div
      className={cn(
        "relative flex flex-col gap-6 rounded-3xl p-8",
        plan.highlight ? "bg-ink text-ivory shadow-lift" : "border border-border bg-card shadow-soft"
      )}
    >
      {plan.highlight && (
        <span className="absolute top-6 right-6 rounded-full bg-gold px-3 py-1 text-xs font-medium text-ink">Most value</span>
      )}
      <div className="space-y-2">
        <h3 className={cn("text-sm font-medium tracking-[0.14em] uppercase", plan.highlight ? "text-gold" : "text-gold-deep")}>{plan.name}</h3>
        <p className="font-display text-5xl">{plan.price}</p>
        <p className={cn("text-sm", plan.highlight ? "text-ivory/60" : "text-muted-foreground")}>{plan.unit}</p>
      </div>
      <ul className="flex-1 space-y-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-3 text-sm">
            <CheckIcon className={cn("mt-0.5 size-4 shrink-0", plan.highlight ? "text-gold" : "text-gold-deep")} aria-hidden="true" />
            {feature}
          </li>
        ))}
      </ul>
      <Link href={plan.cta.href} className={cn(buttonVariants({ variant: plan.highlight ? "gold" : "outline", size: "lg" }), "w-full")}>
        {plan.cta.label}
      </Link>
    </div>
  )
}

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title="Free to browse. Pay only for extras."
        description="Investors never pay to search, save or contact a business. Businesses pay a small fee to list."
      />
      <section className="py-20">
        <div className="container-page space-y-16">
          <div className="space-y-8">
            <h2 className="font-display text-4xl text-ink">For investors</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {INVESTOR_PLANS.map((plan) => <PlanCard key={plan.name} plan={plan} />)}
            </div>
          </div>
          <div className="space-y-8">
            <h2 className="font-display text-4xl text-ink">For businesses</h2>
            <div className="grid gap-6 lg:grid-cols-3">
              {BUSINESS_PLANS.map((plan) => <PlanCard key={plan.name} plan={plan} />)}
            </div>
          </div>
          <div className="space-y-6">
            <h2 className="font-display text-3xl text-ink">Or buy one AI tool at a time</h2>
            <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
              <table className="w-full min-w-[560px] text-sm">
                <thead className="border-b border-border text-left text-xs tracking-[0.12em] text-muted-foreground uppercase">
                  <tr>
                    <th scope="col" className="px-6 py-3 font-medium">Tool</th>
                    <th scope="col" className="px-6 py-3 font-medium">What you get</th>
                    <th scope="col" className="px-6 py-3 text-right font-medium">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ["AI executive summary", "A one-page summary you can edit", "USD 5"],
                    ["AI pitch deck", "16 slides, as PowerPoint or PDF", "USD 15–30"],
                    ["AI financial projections", "Income, cash flow and break-even for three years", "USD 15–25"],
                  ].map(([tool, what, price]) => (
                    <tr key={tool}>
                      <th scope="row" className="px-6 py-4 text-left font-medium text-ink">{tool}</th>
                      <td className="px-6 py-4 text-muted-foreground">{what}</td>
                      <td className="px-6 py-4 text-right font-medium tabular-nums">{price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-muted-foreground">
              Starting price ranges, to be confirmed after testing. Payments are only ever for Publically&rsquo;s own services.{" "}
              {siteConfig.moneyDisclaimer}
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
