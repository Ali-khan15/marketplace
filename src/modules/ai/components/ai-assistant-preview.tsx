"use client"

import { FileTextIcon, LineChartIcon, PercentIcon, PresentationIcon, ScrollTextIcon, SparklesIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { FormField } from "@/components/shared/form-field"
import { formatMoney, money } from "@/lib/money"
import { cn } from "@/lib/utils"
import { valuationRange } from "../equity"

const TOOLS = [
  { key: "equity", icon: PercentIcon, title: "Equity guidance", live: true },
  { key: "profile", icon: FileTextIcon, title: "Business profile" },
  { key: "deck", icon: PresentationIcon, title: "Pitch deck" },
  { key: "projections", icon: LineChartIcon, title: "Projections" },
  { key: "plan", icon: ScrollTextIcon, title: "Business plan" },
] as const
type ToolKey = (typeof TOOLS)[number]["key"]

const DECK = [
  "Cover", "Business overview", "The problem", "Our solution", "Product or service", "Target market", "Market opportunity", "Business model",
  "Competitors", "Marketing and growth", "Financial performance", "Projections", "Funding requirement", "Use of funds", "Investment structure", "Contact",
]

const usd = (n: number) => formatMoney(money(Math.round(n), "USD"))

function EquityTool() {
  const [preMoney, setPreMoney] = useState("400000")
  const [raise, setRaise] = useState("100000")
  const [founderStake, setFounderStake] = useState("100")
  const scenarios = useMemo(
    () => valuationRange(Number(preMoney) || 0, Number(raise) || 0, Math.min(Number(founderStake) || 100, 100)),
    [preMoney, raise, founderStake]
  )
  const base = scenarios[1]!

  return (
    <div className="space-y-8">
      <div className="grid gap-5 sm:grid-cols-3">
        <FormField id="eq-pre" label="Agreed pre-money valuation (USD)"><Input id="eq-pre" inputMode="numeric" value={preMoney} onChange={(e) => setPreMoney(e.target.value)} /></FormField>
        <FormField id="eq-raise" label="Amount you're raising (USD)"><Input id="eq-raise" inputMode="numeric" value={raise} onChange={(e) => setRaise(e.target.value)} /></FormField>
        <FormField id="eq-own" label="Founders' current stake, %"><Input id="eq-own" inputMode="numeric" value={founderStake} onChange={(e) => setFounderStake(e.target.value)} /></FormField>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-ink p-6 text-ivory">
          <p className="text-xs tracking-[0.14em] text-gold uppercase">Post-money valuation</p>
          <p className="mt-2 font-display text-4xl">{usd(base.postMoney)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">Investor would own</p>
          <p className="mt-2 font-display text-4xl text-ink">{base.investorPercent.toFixed(1)}%</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">Founders keep</p>
          <p className="mt-2 font-display text-4xl text-ink">{base.founderPercent.toFixed(1)}%</p>
        </div>
      </div>
      <div className="space-y-3">
        <h3 className="font-semibold text-ink">The same raise at different valuations</h3>
        {scenarios.map((s) => (
          <div key={s.label} className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-ink">{s.label} · pre-money {usd(s.preMoney)}</span>
              <span className="text-muted-foreground tabular-nums">Investor {s.investorPercent.toFixed(1)}%</span>
            </div>
            <div className="flex h-3 overflow-hidden rounded-full bg-muted">
              <div className="bg-ink" style={{ width: `${100 - s.investorPercent}%` }} />
              <div className="bg-gold" style={{ width: `${s.investorPercent}%` }} />
            </div>
          </div>
        ))}
      </div>
      <p className="rounded-xl bg-sand px-5 py-4 text-sm text-muted-foreground">
        Illustrative scenarios, not a certified valuation, and not a recommendation of what equity to offer. In Phase 3 the AI
        explains dilution and alternatives in plain language.
      </p>
    </div>
  )
}

const SAMPLE_PROFILE = `Marula Cold Press turns a wild, seasonal fruit into a year-round premium drink. We buy marula from 140 registered harvesters in northern Namibia, cold-press it in Windhoek, and sell bottled juice to 34 shops and 9 safari lodges.

Value proposition: a distinctive, locally sourced product with a clear origin story that hotels and lodges can't get elsewhere.

Growth strategy: a second press and a cold room let us store pulp and sell outside the harvest season, doubling output within 18 months.`

export function AiAssistantPreview() {
  const [tool, setTool] = useState<ToolKey>("equity")
  const [profile, setProfile] = useState(SAMPLE_PROFILE)

  return (
    <div className="container-page grid gap-10 py-12 lg:grid-cols-[260px_minmax(0,1fr)]">
      <nav aria-label="AI tools" className="flex gap-2 overflow-x-auto lg:flex-col">
        {TOOLS.map(({ key, icon: Icon, title, ...rest }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTool(key)}
            aria-current={tool === key ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition-colors",
              tool === key ? "bg-ink text-ivory" : "text-ink hover:bg-sand"
            )}
          >
            <Icon className={cn("size-4", tool === key ? "text-gold" : "text-gold-deep")} aria-hidden="true" />
            {title}
            {"live" in rest && <span className="ml-auto rounded-full bg-gold px-2 py-0.5 text-[10px] text-ink">Try it</span>}
          </button>
        ))}
      </nav>

      <div className="min-w-0 rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-10">
        {tool === "equity" && <EquityTool />}
        {tool === "profile" && (
          <div className="space-y-5">
            <SampleNote />
            <FormField id="ai-profile" label="Generated business profile (you can edit everything)">
              <Textarea id="ai-profile" rows={12} value={profile} onChange={(e) => setProfile(e.target.value)} />
            </FormField>
          </div>
        )}
        {tool === "deck" && (
          <div className="space-y-5">
            <SampleNote />
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {DECK.map((slide, i) => (
                <li key={slide} className="flex aspect-[16/10] flex-col justify-between rounded-xl bg-gradient-to-br from-ink to-ink-soft p-3 text-ivory">
                  <span className="text-[10px] text-gold tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-base leading-tight">{slide}</span>
                </li>
              ))}
            </ol>
            <p className="text-sm text-muted-foreground">Edit every slide, then export to PowerPoint or PDF.</p>
          </div>
        )}
        {tool === "projections" && <ProjectionsPreview />}
        {tool === "plan" && (
          <div className="space-y-5">
            <SampleNote />
            <ul className="grid gap-2 sm:grid-cols-2">
              {["Executive summary", "Business model", "Market overview", "Target audience", "Competitor landscape", "Marketing strategy", "Operations plan", "Staffing", "Startup costs", "Financial projections", "Funding requirements"].map((s) => (
                <li key={s} className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 text-sm text-ink">
                  <FileTextIcon className="size-4 text-gold-deep" aria-hidden="true" /> {s}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

function SampleNote() {
  return (
    <p className="flex items-center gap-2 rounded-xl bg-gold-soft px-4 py-3 text-sm text-gold-deep">
      <SparklesIcon className="size-4" aria-hidden="true" /> Sample output. Live AI generation arrives in Phase 3.
    </p>
  )
}

function ProjectionsPreview() {
  const rows = [
    ["Revenue", 3_960_000, 5_150_000, 6_440_000],
    ["Cost of goods", -1_780_000, -2_270_000, -2_770_000],
    ["Operating expenses", -1_520_000, -1_820_000, -2_090_000],
    ["Net profit", 475_000, 790_000, 1_190_000],
  ] as const
  return (
    <div className="space-y-5">
      <SampleNote />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <caption className="sr-only">Three-year income projection</caption>
          <thead className="border-b border-border text-left text-xs tracking-[0.12em] text-muted-foreground uppercase">
            <tr>
              <th scope="col" className="py-3 font-medium">NAD</th>
              <th scope="col" className="py-3 text-right font-medium">2025 <span className="normal-case">(historical)</span></th>
              <th scope="col" className="py-3 text-right font-medium text-gold-deep">2026 forecast</th>
              <th scope="col" className="py-3 text-right font-medium text-gold-deep">2027 forecast</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map(([label, ...values]) => (
              <tr key={label} className={label === "Net profit" ? "font-semibold" : ""}>
                <th scope="row" className="py-3 text-left font-medium">{label}</th>
                {values.map((v, i) => (
                  <td key={i} className={cn("py-3 text-right tabular-nums", i > 0 && "bg-gold-soft/40")}>{v.toLocaleString("en")}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">Historical figures are the owner&rsquo;s. Shaded columns are AI forecasts based on stated assumptions, and are labelled as such everywhere they appear.</p>
    </div>
  )
}
