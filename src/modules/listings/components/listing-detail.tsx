"use client"

import {
  ArrowLeftIcon,
  CalendarIcon,
  CheckCircle2Icon,
  ClockIcon,
  DownloadIcon,
  FileTextIcon,
  GlobeIcon,
  LockIcon,
  MapPinIcon,
  MessageSquareIcon,
  PlayIcon,
  SearchXIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useParams, usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { BusinessLogo } from "@/components/shared/business-logo"
import { EmptyState } from "@/components/shared/empty-state"
import { ListingStatusBadge } from "@/components/shared/listing-status-badge"
import { MoneyText } from "@/components/shared/money-text"
import { UserAvatar } from "@/components/shared/user-avatar"
import { siteConfig } from "@/config/site"
import { useCategoryName, useDocumentAccess, useListingBySlug, useSession, useUser } from "@/demo/hooks"
import { useActions, useDemoStore } from "@/demo/store"
import { countryName } from "@/lib/countries"
import { formatDate } from "@/lib/format"
import { formatMoney } from "@/lib/money"
import { cn } from "@/lib/utils"
import { InterestDialog } from "@/modules/connections/components/interest-dialog"
import { INTENT_SHORT_LABELS } from "@/modules/connections/types"
import { ReportDialog } from "@/modules/moderation/components/report-dialog"
import { OPPORTUNITY_LABELS, STAGE_LABELS, VISIBILITY_LABELS } from "../labels"
import type { Listing } from "../types"
import { SaveButton } from "./save-button"
import { VideoPitchDialog } from "./video-pitch"

export function ListingDetailView() {
  const { slug } = useParams<{ slug: string }>()
  const listing = useListingBySlug(slug)
  const session = useSession()
  const actions = useActions()

  const canView =
    !!listing &&
    (listing.status === "published" || listing.ownerId === session?.id || session?.roles.includes("admin"))

  useEffect(() => {
    if (listing?.status === "published") actions.listings.recordView(listing.id)
  }, [listing?.id, listing?.status, actions])

  if (!listing || !canView) {
    return (
      <div className="container-page pt-36 pb-24">
        <EmptyState
          icon={SearchXIcon}
          title="This opportunity isn't available"
          description="It may have been paused, closed or not yet approved by our team."
          action={
            <Link href="/discover" className={buttonVariants()}>
              Browse live opportunities
            </Link>
          }
        />
      </div>
    )
  }

  return <ListingDetail listing={listing} />
}


function ListingDetail({ listing }: { listing: Listing }) {
  const [videoOpen, setVideoOpen] = useState(false)
  const category = useCategoryName(listing.categoryId)
  const session = useSession()
  const isOwner = session?.id === listing.ownerId

  return (
    <article className="pb-24">
      {listing.status !== "published" && (
        <div className="fixed inset-x-0 top-[72px] z-30 border-b border-warning/20 bg-warning-soft py-2.5 text-center text-sm text-warning">
          Preview only. This listing is <strong className="font-semibold">{listing.status}</strong> and not visible to the public.
        </div>
      )}

      <Gallery listing={listing} onPlay={() => setVideoOpen(true)} />

      <div className="container-page grid gap-12 pt-10 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-14">
          <header className="space-y-6">
            <Link href="/discover" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-ink">
              <ArrowLeftIcon className="size-4" /> All opportunities
            </Link>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <BusinessLogo logo={listing.logo} name={listing.businessName} size="lg" />
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {listing.isFeatured && (
                    <span className="inline-flex h-6 items-center gap-1 rounded-full bg-gold px-2.5 text-xs font-medium text-ink">
                      <StarIcon className="size-3 fill-current" aria-hidden="true" /> Featured
                    </span>
                  )}
                  {listing.status !== "published" && <ListingStatusBadge status={listing.status} />}
                </div>
                <h1 className="font-display text-5xl leading-none text-ink sm:text-6xl">{listing.businessName}</h1>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPinIcon className="size-4" aria-hidden="true" /> {listing.city}, {countryName(listing.countryCode)}
                  </span>
                  <span>{category}</span>
                  {listing.website && (
                    <a href={listing.website} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 hover:text-ink">
                      <GlobeIcon className="size-4" aria-hidden="true" /> Website
                    </a>
                  )}
                </p>
              </div>
            </div>
            <p className="max-w-3xl font-display text-2xl leading-snug text-ink/90 sm:text-3xl">{listing.summary}</p>
          </header>

          <AtAGlance listing={listing} category={category} />

          <Section title="About the business">
            <div className="space-y-4 text-[1.05rem] leading-relaxed text-ink/80">
              {listing.description.split("\n\n").map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
          </Section>

          <Financials listing={listing} />
          <UseOfFunds listing={listing} />

          {listing.photos.length > 1 && (
            <Section title="Photographs">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {listing.photos.map((photo) => (
                  <div key={photo.id} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-sand">
                    <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 640px) 33vw, 50vw" className="object-cover" />
                  </div>
                ))}
              </div>
            </Section>
          )}

          <Documents listing={listing} />

          <div className="space-y-4 rounded-2xl border border-border bg-sand/50 p-6 text-sm leading-relaxed text-muted-foreground">
            <p className="flex items-start gap-3">
              <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-gold-deep" aria-hidden="true" />
              <span>
                The owner is responsible for the accuracy of this listing. Publically reviews listings for compliance with
                its rules but has not verified the figures. {siteConfig.moneyDisclaimer}
              </span>
            </p>
            {!isOwner && <ReportDialog listingId={listing.id} businessName={listing.businessName} />}
          </div>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <DealCard listing={listing} />
          <OwnerCard ownerId={listing.ownerId} />
          {!isOwner && (
            <div className="space-y-3 rounded-2xl bg-ink p-6 text-ivory">
              <p className="flex items-center gap-2 text-sm font-medium text-gold">
                <SparklesIcon className="size-4" aria-hidden="true" /> AI Investor Analyst
              </p>
              <p className="text-sm leading-relaxed text-ivory/75">
                Strengths, risks, missing information and the questions to ask, generated from this listing.
              </p>
              <Link href={`/ai/analyst?listing=${listing.slug}`} className={cn(buttonVariants({ variant: "gold", size: "sm" }))}>
                See a sample analysis
              </Link>
            </div>
          )}
        </aside>
      </div>

      <VideoPitchDialog listing={listing} open={videoOpen} onOpenChange={setVideoOpen} />
    </article>
  )
}

function Gallery({ listing, onPlay }: { listing: Listing; onPlay: () => void }) {
  const [main, ...rest] = listing.photos
  return (
    <div className="bg-ink pt-[72px]">
      <div className="container-page grid gap-2 py-2 sm:py-4 md:grid-cols-[2fr_1fr] md:gap-3">
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl md:aspect-auto md:h-[460px]">
          <Image src={main?.src ?? listing.coverImage} alt={main?.alt ?? ""} fill priority sizes="(min-width: 768px) 66vw, 100vw" className="object-cover" />
          {listing.video && (
            <button
              type="button"
              onClick={onPlay}
              className="absolute bottom-5 left-5 inline-flex h-12 items-center gap-3 rounded-full bg-white/95 pr-5 pl-1.5 text-sm font-medium text-ink shadow-lift backdrop-blur transition-transform hover:scale-[1.02]"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-gold">
                <PlayIcon className="ml-0.5 size-4 fill-current" aria-hidden="true" />
              </span>
              Watch the pitch
              <span className="text-muted-foreground tabular-nums">
                {Math.floor(listing.video.durationSeconds / 60)}:{String(listing.video.durationSeconds % 60).padStart(2, "0")}
              </span>
            </button>
          )}
        </div>
        <div className="hidden grid-rows-2 gap-3 md:grid">
          {[0, 1].map((i) => {
            const photo = rest[i]
            return (
              <div key={i} className="relative overflow-hidden rounded-2xl bg-ink-soft">
                {photo ? (
                  <Image src={photo.src} alt={photo.alt} fill sizes="33vw" className="object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <BusinessLogo logo={listing.logo} name={listing.businessName} size="xl" />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Section({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="space-y-6">
      <div className="flex items-end justify-between gap-4 border-b border-border pb-4">
        <h2 className="font-display text-3xl text-ink">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

function AtAGlance({ listing, category }: { listing: Listing; category: string }) {
  const facts: [string, React.ReactNode][] = [
    ["Industry", category],
    ["Stage", STAGE_LABELS[listing.stage]],
    ["Looking for", listing.opportunityTypes.map((t) => OPPORTUNITY_LABELS[t]).join(", ")],
    ["Location", `${listing.city}, ${countryName(listing.countryCode)}`],
  ]
  if (listing.funding.equityPercent !== undefined) facts.push(["Equity offered", `${listing.funding.equityPercent}%`])
  if (listing.funding.minimum) facts.push(["Smallest investment", formatMoney(listing.funding.minimum)])
  if (listing.funding.valuation) facts.push(["Owner's valuation", formatMoney(listing.funding.valuation)])
  if (listing.publishedAt) facts.push(["Listed", formatDate(listing.publishedAt)])

  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-card shadow-soft sm:grid-cols-4">
      {facts.map(([label, value]) => (
        <div key={label} className="space-y-1.5 border-r border-b border-border p-5 [&:nth-child(2n)]:border-r-0 sm:[&:nth-child(2n)]:border-r sm:[&:nth-child(4n)]:border-r-0">
          <dt className="text-[0.7rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">{label}</dt>
          <dd className="text-sm font-medium text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Financials({ listing }: { listing: Listing }) {
  const { history, revenue, netProfit } = listing.financials
  if (history.length === 0 && !revenue) return null
  const max = Math.max(...history.map((y) => y.revenue.amountMinor), 1)

  return (
    <Section
      title="Revenue and profit"
      aside={<span className="rounded-full bg-warning-soft px-3 py-1 text-xs font-medium text-warning">Entered by the owner</span>}
    >
      {history.length > 0 ? (
        <div className="space-y-6">
          <div className="grid grid-cols-3 items-end gap-4 sm:gap-8" role="img" aria-label="Revenue by year">
            {history.map((year) => (
              <div key={year.year} className="flex flex-col items-center gap-3">
                <MoneyText value={year.revenue} compact className="text-sm font-semibold text-ink" />
                <div className="flex h-44 w-full items-end">
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-ink to-ink-soft"
                    style={{ height: `${(year.revenue.amountMinor / max) * 100}%` }}
                  />
                </div>
                <span className="text-sm text-muted-foreground">{year.year}</span>
              </div>
            ))}
          </div>
          <table className="w-full text-sm">
            <caption className="sr-only">Historical revenue and net profit</caption>
            <thead>
              <tr className="border-b border-border text-left text-xs tracking-[0.12em] text-muted-foreground uppercase">
                <th scope="col" className="py-3 font-medium">Year</th>
                <th scope="col" className="py-3 text-right font-medium">Revenue</th>
                <th scope="col" className="py-3 text-right font-medium">Net profit</th>
                <th scope="col" className="hidden py-3 text-right font-medium sm:table-cell">Margin</th>
              </tr>
            </thead>
            <tbody>
              {history.map((year) => (
                <tr key={year.year} className="border-b border-border/60 last:border-0">
                  <th scope="row" className="py-3 text-left font-medium">{year.year}</th>
                  <td className="py-3 text-right tabular-nums">{formatMoney(year.revenue)}</td>
                  <td className="py-3 text-right tabular-nums">{year.netProfit ? formatMoney(year.netProfit) : "Not given"}</td>
                  <td className="hidden py-3 text-right tabular-nums sm:table-cell">
                    {year.netProfit ? `${((year.netProfit.amountMinor / year.revenue.amountMinor) * 100).toFixed(1)}%` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <dl className="grid gap-4 sm:grid-cols-2">
          {revenue && (
            <div className="rounded-xl border border-border bg-card p-5">
              <dt className="text-sm text-muted-foreground">Yearly revenue</dt>
              <dd className="mt-1 text-2xl font-semibold"><MoneyText value={revenue} showApprox /></dd>
            </div>
          )}
          {netProfit && (
            <div className="rounded-xl border border-border bg-card p-5">
              <dt className="text-sm text-muted-foreground">Net profit</dt>
              <dd className="mt-1 text-2xl font-semibold"><MoneyText value={netProfit} showApprox /></dd>
            </div>
          )}
        </dl>
      )}
      <p className="text-xs text-muted-foreground">Historical figures as stated by the owner. Publically has not checked them.</p>
    </Section>
  )
}

function UseOfFunds({ listing }: { listing: Listing }) {
  const { allocations, useOfFunds, expectedGrowth, required } = listing.funding
  return (
    <Section title="How the money will be used">
      <p className="text-[1.05rem] leading-relaxed text-ink/80">{useOfFunds}</p>
      <ul className="space-y-4">
        {allocations.map((item) => (
          <li key={item.label} className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-ink">{item.label}</span>
              <span className="text-muted-foreground tabular-nums">
                {item.percent}% · {formatMoney({ ...required, amountMinor: Math.round((required.amountMinor * item.percent) / 100) }, { compact: true })}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-gold" style={{ width: `${item.percent}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <div className="rounded-xl border-l-2 border-gold bg-gold-soft/50 px-5 py-4">
        <p className="text-xs font-medium tracking-[0.14em] text-gold-deep uppercase">Expected growth · Owner&rsquo;s forecast</p>
        <p className="mt-1 text-ink">{expectedGrowth}</p>
      </div>
    </Section>
  )
}

function Documents({ listing }: { listing: Listing }) {
  const { canOpen, isOwner } = useDocumentAccess(listing)
  if (listing.documents.length === 0) return null
  return (
    <Section title="Documents">
      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {listing.documents.map((doc) => {
          const open = canOpen(doc.visibility)
          return (
            <li key={doc.id} className="flex items-center gap-4 p-4 sm:p-5">
              <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", open ? "bg-gold-soft text-gold-deep" : "bg-muted text-muted-foreground")}>
                {open ? <FileTextIcon className="size-5" /> : <LockIcon className="size-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ink">{doc.name}</p>
                <p className="text-xs text-muted-foreground">
                  {doc.format} · {doc.sizeLabel} · {VISIBILITY_LABELS[doc.visibility]}
                </p>
              </div>
              {open ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toast.success(`${doc.name} opened`, { description: "In production this downloads via a signed, expiring link." })}
                >
                  <DownloadIcon /> Open
                </Button>
              ) : (
                <span className="text-xs text-muted-foreground">{isOwner ? "" : "Locked"}</span>
              )}
            </li>
          )
        })}
      </ul>
    </Section>
  )
}

function DealCard({ listing }: { listing: Listing }) {
  const router = useRouter()
  const pathname = usePathname()
  const session = useSession()
  const [open, setOpen] = useState(false)
  const request = useDemoStore((s) =>
    s.requests.find((r) => r.listingId === listing.id && r.investorId === s.sessionUserId && r.status !== "withdrawn")
  )
  const isOwner = session?.id === listing.ownerId
  const { funding } = listing

  function contact() {
    if (!session) {
      toast("Create a free account to contact owners", { description: "It takes less than a minute." })
      router.push(`/sign-in?next=${encodeURIComponent(pathname)}`)
      return
    }
    setOpen(true)
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lift">
      <div className="space-y-1 border-b border-border bg-gradient-to-br from-ink to-ink-soft p-6 text-ivory">
        <p className="text-[0.7rem] font-medium tracking-[0.16em] text-gold uppercase">Seeking</p>
        <MoneyText value={funding.required} showApprox className="font-display text-5xl leading-tight" approxClassName="text-sm text-ivory/60" />
        {funding.equityPercent !== undefined && <p className="pt-1 text-sm text-ivory/80">for {funding.equityPercent}% of the business</p>}
      </div>
      <dl className="grid grid-cols-2 gap-px bg-border text-sm">
        {funding.minimum && (
          <div className="bg-card p-4">
            <dt className="text-xs text-muted-foreground">Smallest ticket</dt>
            <dd className="mt-0.5 font-semibold tabular-nums">{formatMoney(funding.minimum, { compact: true })}</dd>
          </div>
        )}
        {funding.valuation && (
          <div className="bg-card p-4">
            <dt className="text-xs text-muted-foreground">Owner&rsquo;s valuation</dt>
            <dd className="mt-0.5 font-semibold tabular-nums">{formatMoney(funding.valuation, { compact: true })}</dd>
          </div>
        )}
        <div className="bg-card p-4">
          <dt className="text-xs text-muted-foreground">Views</dt>
          <dd className="mt-0.5 font-semibold tabular-nums">{listing.stats.views.toLocaleString("en")}</dd>
        </div>
        <div className="bg-card p-4">
          <dt className="text-xs text-muted-foreground">Saved by</dt>
          <dd className="mt-0.5 font-semibold tabular-nums">{listing.stats.saves.toLocaleString("en")} investors</dd>
        </div>
      </dl>
      <div className="space-y-3 p-6">
        {isOwner ? (
          <Link href={`/listings/${listing.id}/edit`} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
            Edit your listing
          </Link>
        ) : request ? (
          <RequestState status={request.status} intent={INTENT_SHORT_LABELS[request.intent]} conversationId={request.conversationId} />
        ) : (
          <Button size="lg" className="w-full" onClick={contact} disabled={listing.status !== "published"}>
            <MessageSquareIcon /> Contact the owner
          </Button>
        )}
        {!isOwner && <SaveButton listingId={listing.id} className="w-full" />}
        <p className="flex items-start gap-2 pt-1 text-xs leading-relaxed text-muted-foreground">
          <LockIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Contact details stay private until the owner accepts. Publically never handles investment money.
        </p>
      </div>
      <InterestDialog listing={listing} open={open} onOpenChange={setOpen} />
    </div>
  )
}

function RequestState({ status, intent, conversationId }: { status: string; intent: string; conversationId?: string }) {
  if (status === "accepted") {
    return (
      <div className="space-y-3">
        <p className="flex items-center gap-2 rounded-xl bg-success-soft px-4 py-3 text-sm text-success">
          <CheckCircle2Icon className="size-4" aria-hidden="true" /> The owner accepted your request
        </p>
        <Link href={`/messages?c=${conversationId}`} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
          <MessageSquareIcon /> Open conversation
        </Link>
      </div>
    )
  }
  if (status === "declined") {
    return <p className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">The owner declined your request ({intent}).</p>
  }
  return (
    <p className="flex items-start gap-2 rounded-xl bg-warning-soft px-4 py-3 text-sm text-warning">
      <ClockIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      Request sent ({intent}). The owner has been emailed and can accept or decline.
    </p>
  )
}

function OwnerCard({ ownerId }: { ownerId: string }) {
  const owner = useUser(ownerId)
  if (!owner) return null
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5">
      <UserAvatar name={owner.name} src={owner.avatar} size="lg" />
      <div className="min-w-0 space-y-0.5">
        <p className="text-xs text-muted-foreground">Listed by</p>
        <p className="font-medium text-ink">{owner.name}</p>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarIcon className="size-3.5" aria-hidden="true" /> Member since {formatDate(owner.createdAt)}
          {owner.emailVerified && (
            <>
              {" · "}
              <CheckCircle2Icon className="size-3.5 text-success" aria-hidden="true" /> Email verified
            </>
          )}
        </p>
      </div>
    </div>
  )
}
