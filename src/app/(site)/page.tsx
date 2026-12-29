import {
  ArrowRightIcon,
  CheckIcon,
  EyeOffIcon,
  FileTextIcon,
  GlobeIcon,
  HandshakeIcon,
  LineChartIcon,
  PercentIcon,
  PresentationIcon,
  ScaleIcon,
  ShieldCheckIcon,
  WalletIcon,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { BrowserOnly } from "@/components/shared/browser-only"
import { SectionHeading } from "@/components/shared/section-heading"
import { buttonVariants } from "@/components/ui/button"
import { siteConfig } from "@/config/site"
import { ListingCardSkeleton } from "@/modules/listings/components/listing-card"
import { BrowseByCountry, BrowseByIndustry } from "@/modules/marketing/components/browse-by"
import { FeaturedListings } from "@/modules/marketing/components/featured-listings"
import { HeroSearch } from "@/modules/marketing/components/hero-search"
import { cn } from "@/lib/utils"

const TRUST_POINTS = [
  { icon: ShieldCheckIcon, label: "Every listing reviewed by a person" },
  { icon: EyeOffIcon, label: "Contact details private until you accept" },
  { icon: GlobeIcon, label: "Open to every country from day one" },
  { icon: WalletIcon, label: "Investment money never passes through us" },
]

const BUSINESS_STEPS = [
  "Describe your business and what you are looking for.",
  "Add photos, documents and a short video pitch.",
  "Our team reviews the listing before it goes live.",
  "Accept the investors you want to talk to.",
]

const INVESTOR_STEPS = [
  "Browse and search every listing for free.",
  "Save the ones you like and watch their pitches.",
  "Send a request to the owner.",
  "Agree your own terms, directly with each other.",
]

const AI_TOOLS = [
  { icon: FileTextIcon, title: "Business profile writer", body: "Turn rough notes into a clear, professional description." },
  { icon: PresentationIcon, title: "Pitch deck generator", body: "A sixteen-slide deck you can edit, then export to PowerPoint or PDF." },
  { icon: LineChartIcon, title: "Three-year projections", body: "Income, cash flow and break-even, with assumptions clearly labelled." },
  { icon: PercentIcon, title: "Equity guidance", body: "Illustrative ownership and dilution scenarios. Never a certified valuation." },
  { icon: ScaleIcon, title: "Investor analyst", body: "Strengths, risks, missing information and questions to ask the owner." },
]

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <Image
          src="/images/site/skyscraper.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[center_30%] opacity-60"
        />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgb(15_26_43/0.55),rgb(15_26_43/0.92)_60%)]" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-ink to-transparent" />
        <div className="container-page flex min-h-[min(100svh,920px)] flex-col justify-center pt-32 pb-20">
          <div className="max-w-3xl space-y-8 motion-safe:animate-fade-up">
            <p className="eyebrow !text-gold">The global marketplace for business opportunities</p>
            <h1 className="font-display text-[3.4rem] leading-[0.98] text-balance sm:text-7xl lg:text-[5.6rem]">
              Good Businesses Deserve <em className="text-gold not-italic sm:italic">Good Investors.</em>
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-white/75 sm:text-xl">
              Discover business opportunities, find investment partners and take your business to the next level.
              Publically connects entrepreneurs and investors across the world.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/discover" className={buttonVariants({ variant: "gold", size: "lg" })}>
                Explore Opportunities <ArrowRightIcon />
              </Link>
              <Link href="/listings/new" className={buttonVariants({ variant: "outline-light", size: "lg" })}>
                List Your Business
              </Link>
            </div>
            <HeroSearch />
          </div>
        </div>
        <div className="border-t border-white/10 bg-ink/60 backdrop-blur">
          <ul className="container-page grid grid-cols-1 gap-x-8 gap-y-4 py-6 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_POINTS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm text-white/80">
                <Icon className="size-4 shrink-0 text-gold" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Featured */}
      <section className="py-24 sm:py-32">
        <div className="container-page space-y-12">
          <SectionHeading
            eyebrow="Featured opportunities"
            title="Businesses worth a closer look"
            description="Hand-picked listings from founders across six continents. Every one reviewed by our team before it went live."
            action={
              <Link href="/discover" className={buttonVariants({ variant: "outline" })}>
                See all opportunities <ArrowRightIcon />
              </Link>
            }
          />
          <BrowserOnly
            fallback={
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }, (_, i) => (
                  <ListingCardSkeleton key={i} />
                ))}
              </div>
            }
          >
            <FeaturedListings />
          </BrowserOnly>
        </div>
      </section>

      {/* Industries */}
      <section className="border-y border-border bg-sand/60 py-24 sm:py-28">
        <div className="container-page space-y-12">
          <SectionHeading
            eyebrow="Browse by industry"
            title="Sixteen sectors, one marketplace"
            description="From neighbourhood cafés to deep-tech start-ups. Choose an industry to see every live opportunity in it."
          />
          <BrowserOnly fallback={<div className="h-80" />}>
            <BrowseByIndustry />
          </BrowserOnly>
        </div>
      </section>

      {/* Countries */}
      <section className="relative overflow-hidden bg-ink py-24 text-ivory sm:py-28">
        <div aria-hidden="true" className="absolute -top-40 -right-40 size-[520px] rounded-full border border-gold/20" />
        <div aria-hidden="true" className="absolute -top-20 -right-20 size-[520px] rounded-full border border-white/5" />
        <div className="container-page relative grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:items-center">
          <div className="space-y-4">
            <p className="eyebrow !text-gold">Browse by country</p>
            <h2 className="font-display text-4xl text-balance sm:text-5xl">Global from the very first day</h2>
            <p className="max-w-md text-lg leading-relaxed text-ivory/70">
              Listings are open to every country. Each amount is shown in the owner&rsquo;s own currency, with an
              indicative conversion beside it.
            </p>
          </div>
          <BrowserOnly fallback={<div className="h-40" />}>
            <BrowseByCountry />
          </BrowserOnly>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-24 sm:py-32">
        <div className="container-page space-y-14">
          <SectionHeading
            align="center"
            eyebrow="How Publically works"
            title="A simple path from first look to first conversation"
            description="You agree terms directly with each other. Publically never collects, holds or transfers investment money."
          />
          <div className="grid gap-6 lg:grid-cols-2">
            <Steps title="If you have a business" steps={BUSINESS_STEPS} href="/listings/new" cta="List your business" tone="light" />
            <Steps title="If you want to invest" steps={INVESTOR_STEPS} href="/discover" cta="Start exploring" tone="dark" />
          </div>
        </div>
      </section>

      {/* AI tools */}
      <section className="bg-sand/60 py-24 sm:py-32">
        <div className="container-page grid gap-14 lg:grid-cols-[1fr_1.15fr] lg:items-start">
          <div className="space-y-6 lg:sticky lg:top-28">
            <p className="eyebrow">AI-powered business tools</p>
            <h2 className="font-display text-4xl text-balance text-ink sm:text-5xl">
              Investment-ready, without the consultant&rsquo;s invoice
            </h2>
            <p className="text-lg leading-relaxed text-muted-foreground">
              Answer a few questions and get a first draft you can edit: a business profile, a pitch deck, three-year
              projections, equity scenarios and a full business plan.
            </p>
            <EquityIllustration />
            <Link href="/ai/assistant" className={buttonVariants({ variant: "default", size: "lg" })}>
              Preview the AI assistant <ArrowRightIcon />
            </Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {AI_TOOLS.map(({ icon: Icon, title, body }, index) => (
              <li
                key={title}
                className={cn(
                  "rounded-2xl border border-border bg-card p-6 shadow-soft",
                  index === AI_TOOLS.length - 1 && "sm:col-span-2"
                )}
              >
                <span className="mb-5 flex size-11 items-center justify-center rounded-xl bg-ink text-gold">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mb-1.5 font-semibold text-ink">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Why */}
      <section className="py-24 sm:py-32">
        <div className="container-page grid gap-6 lg:grid-cols-2">
          <WhyCard
            image="/images/site/workspace.jpg"
            eyebrow="Why investors use Publically"
            points={[
              "Browsing, searching, saving and contacting owners are always free.",
              "Small, local businesses as well as large ones, in any industry.",
              "Watch the owner explain the business on video.",
              "Buy an AI analysis only when you want a closer look.",
            ]}
          />
          <WhyCard
            image="/images/site/team.jpg"
            eyebrow="Why businesses use Publically"
            points={[
              "Reach investors, partners, franchisees and buyers in one place.",
              "A listing costs a small fee, not a consultant's retainer.",
              "Your contact details stay private until you accept a request.",
              "Turn rough notes into a pitch deck and projections.",
            ]}
          />
        </div>
      </section>

      {/* CTA */}
      <section className="pb-24 sm:pb-32">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-[2rem] bg-ink px-8 py-16 text-center text-ivory sm:px-16 sm:py-24">
            <Image src="/images/site/office.jpg" alt="" fill sizes="100vw" className="object-cover opacity-20" />
            <div className="relative mx-auto max-w-2xl space-y-6">
              <HandshakeIcon className="mx-auto size-10 text-gold" aria-hidden="true" />
              <h2 className="font-display text-4xl text-balance sm:text-6xl">Open your doors to investors</h2>
              <p className="text-lg text-ivory/70">One free account lets you list a business, invest, or do both.</p>
              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/sign-up" className={buttonVariants({ variant: "gold", size: "lg" })}>
                  Create a free account
                </Link>
                <Link href="/discover" className={buttonVariants({ variant: "outline-light", size: "lg" })}>
                  Browse opportunities
                </Link>
              </div>
              <p className="pt-4 text-xs text-ivory/50">{siteConfig.moneyDisclaimer}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function Steps({
  title,
  steps,
  href,
  cta,
  tone,
}: {
  title: string
  steps: string[]
  href: string
  cta: string
  tone: "light" | "dark"
}) {
  const dark = tone === "dark"
  return (
    <div
      className={cn(
        "flex flex-col gap-8 rounded-3xl p-8 sm:p-12",
        dark ? "bg-ink text-ivory" : "border border-border bg-card shadow-soft"
      )}
    >
      <h3 className="font-display text-3xl">{title}</h3>
      <ol className="space-y-5">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-5">
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-full font-display text-lg",
                dark ? "bg-gold text-ink" : "bg-gold-soft text-gold-deep"
              )}
            >
              {index + 1}
            </span>
            <p className={cn("pt-1.5 leading-relaxed", dark ? "text-ivory/80" : "text-ink/80")}>{step}</p>
          </li>
        ))}
      </ol>
      <Link href={href} className={cn(buttonVariants({ variant: dark ? "gold" : "default" }), "mt-auto self-start")}>
        {cta} <ArrowRightIcon />
      </Link>
    </div>
  )
}

function WhyCard({ image, eyebrow, points }: { image: string; eyebrow: string; points: string[] }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
      <div className="relative aspect-[16/8]">
        <Image src={image} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="space-y-6 p-8 sm:p-10">
        <h3 className="font-display text-3xl text-ink">{eyebrow}</h3>
        <ul className="space-y-3.5">
          {points.map((point) => (
            <li key={point} className="flex gap-3 text-ink/80">
              <CheckIcon className="mt-1 size-4 shrink-0 text-gold-deep" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function EquityIllustration() {
  return (
    <figure className="space-y-3 rounded-2xl border border-border bg-card p-6">
      <figcaption className="text-sm font-medium text-ink">
        Example: raising USD 100,000 at a USD 400,000 pre-money valuation
      </figcaption>
      <div className="flex h-11 overflow-hidden rounded-lg text-sm font-medium" role="img" aria-label="Owners keep 80%, investor gets 20%">
        <div className="flex w-4/5 items-center bg-ink px-4 text-ivory">Owners keep 80%</div>
        <div className="flex w-1/5 items-center justify-center bg-gold text-ink">20%</div>
      </div>
      <p className="text-xs text-muted-foreground">Post-money valuation USD 500,000. An illustration, not a valuation.</p>
    </figure>
  )
}
