"use client"

import { ArrowLeftIcon, SparklesIcon } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { StatusBadge, type BadgeTone } from "@/components/shared/status-badge"
import { usePublishedListings } from "@/demo/hooks"
import { formatMoney, toMajor, money } from "@/lib/money"
import type { Listing } from "@/modules/listings/types"

type Source = { label: string; tone: BadgeTone }
const OWNER: Source = { label: "Stated by the owner", tone: "warning" }
const AI: Source = { label: "AI estimate", tone: "info" }
const MISSING: Source = { label: "Missing", tone: "danger" }

function buildReport(listing: Listing) {
  const { funding, financials } = listing
  const history = financials.history
  const growth =
    history.length >= 2 ? ((toMajor(history.at(-1)!.revenue) / toMajor(history.at(-2)!.revenue) - 1) * 100).toFixed(0) : null
  const profit = financials.netProfit ? toMajor(financials.netProfit) : null
  const equity = funding.equityPercent
  const scenarios =
    profit !== null && equity
      ? [
          { label: "Downside", factor: 0.5 },
          { label: "Base", factor: 1 },
          { label: "Best case", factor: 1.6 },
        ].map(({ label, factor }) => {
          const share = (profit * factor * equity) / 100
          const payback = share > 0 ? toMajor(funding.required) / share : null
          return { label, share: money(share, funding.required.currency), payback }
        })
      : []

  const strengths = [
    growth && `Revenue grew about ${growth}% in the last year on the owner's figures.`,
    profit !== null && financials.revenue && `Net margin of ${((profit / toMajor(financials.revenue)) * 100).toFixed(0)}% on stated revenue.`,
    `A clear use of funds: ${funding.useOfFunds.charAt(0).toLowerCase()}${funding.useOfFunds.slice(1)}`,
    listing.video && "The owner explains the business on video.",
  ].filter(Boolean) as string[]

  const sources: [string, Source][] = [
    ["Historical revenue", history.length ? OWNER : financials.revenue ? OWNER : MISSING],
    ["Net profit", financials.netProfit ? OWNER : MISSING],
    ["Valuation", funding.valuation ? OWNER : MISSING],
    ["Return scenarios", AI],
    ["Company registration", MISSING],
    ["Cash flow and debts", MISSING],
  ]
  return { strengths, scenarios, sources }
}

export function AiAnalystPreview() {
  const slug = useSearchParams().get("listing")
  const listings = usePublishedListings()
  const listing = listings.find((l) => l.slug === slug) ?? listings.find((l) => l.slug === "marula-cold-press") ?? listings[0]
  if (!listing) return null
  const report = buildReport(listing)
  const maxShare = Math.max(...report.scenarios.map((s) => s.share.amountMinor), 1)

  return (
    <>
      <section className="bg-ink pt-32 pb-14 text-ivory">
        <div className="container-page space-y-5">
          <Link href={`/businesses/${listing.slug}`} className="inline-flex items-center gap-2 text-sm text-ivory/70 hover:text-ivory">
            <ArrowLeftIcon className="size-4" /> Back to the listing
          </Link>
          <p className="flex items-center gap-2 text-sm text-gold"><SparklesIcon className="size-4" aria-hidden="true" /> AI Investor Analyst · sample report</p>
          <h1 className="font-display text-5xl sm:text-6xl">{listing.businessName}</h1>
          <p className="max-w-2xl text-lg text-ivory/70">
            A first read of the listing: what looks strong, what could go wrong, and what to ask before you go further.
          </p>
        </div>
      </section>
      <div className="container-page space-y-12 py-14">
        <div className="grid gap-8 lg:grid-cols-2">
          <section className="space-y-4 rounded-3xl border border-border bg-card p-8 shadow-soft">
            <h2 className="font-display text-3xl text-ink">What looks strong</h2>
            <ul className="list-disc space-y-2 pl-5 text-ink/80">{report.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
          </section>
          <section className="space-y-4 rounded-3xl border border-border bg-card p-8 shadow-soft">
            <h2 className="font-display text-3xl text-ink">What could go wrong</h2>
            <ul className="space-y-2 text-ink/80">
              <li><b className="font-semibold">Operational:</b> capacity and key-person dependence.</li>
              <li><b className="font-semibold">Financial:</b> returns depend on using the new capacity.</li>
              <li><b className="font-semibold">Market:</b> cheaper substitutes or imports.</li>
              <li><b className="font-semibold">Regulatory:</b> sector licences and foreign-ownership rules need checking.</li>
            </ul>
          </section>
        </div>

        {report.scenarios.length > 0 && (
          <section className="space-y-5 rounded-3xl bg-sand/70 p-8">
            <h2 className="font-display text-3xl text-ink">What {listing.funding.equityPercent}% could earn each year</h2>
            <p className="text-sm text-muted-foreground">If all profit were paid out to owners. Assumptions, not forecasts by the business.</p>
            {report.scenarios.map((s) => (
              <div key={s.label} className="grid grid-cols-[90px_1fr_auto] items-center gap-4">
                <span className="text-sm font-medium">{s.label}</span>
                <div className="h-6 rounded-r-md bg-ink" style={{ width: `${(s.share.amountMinor / maxShare) * 100}%` }} />
                <span className="text-right text-sm tabular-nums">
                  {formatMoney(s.share)}
                  {s.payback && <span className="block text-xs text-muted-foreground">Money back in ~{Math.round(s.payback)} years</span>}
                </span>
              </div>
            ))}
          </section>
        )}

        <section className="space-y-4">
          <h2 className="font-display text-3xl text-ink">Where the facts come from</h2>
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
            {report.sources.map(([label, source]) => (
              <li key={label} className="flex items-center justify-between px-6 py-4 text-sm">
                <span className="font-medium text-ink">{label}</span>
                <StatusBadge tone={source.tone}>{source.label}</StatusBadge>
              </li>
            ))}
          </ul>
          <p className="font-medium text-ink">Nothing here has been independently verified.</p>
        </section>

        <section className="space-y-4 rounded-3xl bg-gold-soft p-8">
          <h2 className="font-display text-3xl text-ink">Questions to ask the owner</h2>
          <ol className="list-decimal space-y-2 pl-5 text-ink/85 sm:columns-2 sm:gap-12">
            <li>Can I see bank statements and any loans?</li>
            <li>Who are your largest customers, and on what terms?</li>
            <li>How did you arrive at your valuation?</li>
            <li>What rights would a minority owner have?</li>
            <li>What happens if the key supplier or season fails?</li>
            <li>Which licences and registrations do you hold?</li>
          </ol>
        </section>
        <p className="text-sm text-muted-foreground">
          Sample generated from the listing for this preview. This analysis is information, not financial advice, and
          Publically is not a licensed adviser. Returns are never guaranteed.
        </p>
      </div>
    </>
  )
}
