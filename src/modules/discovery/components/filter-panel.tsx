"use client"

import { useMemo } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SimpleSelect } from "@/components/shared/simple-select"
import { useCategories } from "@/demo/hooks"
import { countryName } from "@/lib/countries"
import { formatMoney, money } from "@/lib/money"
import { BUSINESS_STAGES, OPPORTUNITY_TYPES, type Listing } from "@/modules/listings/types"
import { OPPORTUNITY_LABELS, STAGE_LABELS } from "@/modules/listings/labels"
import type { DiscoveryFilters } from "../filters"

const FUNDING_CAPS = [50_000, 100_000, 250_000, 500_000, 1_000_000, 5_000_000]
const TICKET_SIZES = [10_000, 25_000, 50_000, 100_000, 250_000]
const usd = (value: number) => formatMoney(money(value, "USD"), { compact: true })

interface FilterPanelProps {
  filters: DiscoveryFilters
  onChange: (patch: Partial<DiscoveryFilters>) => void
  /** All published listings, used to offer only countries and currencies that exist. */
  listings: Listing[]
  idPrefix: string
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">
        {label}
      </Label>
      {children}
    </div>
  )
}

export function FilterPanel({ filters, onChange, listings, idPrefix }: FilterPanelProps) {
  const categories = useCategories()
  const id = (name: string) => `${idPrefix}-${name}`

  const countryOptions = useMemo(
    () =>
      [...new Set(listings.map((l) => l.countryCode))]
        .map((code) => ({ value: code, label: countryName(code) }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [listings]
  )
  const currencyOptions = useMemo(
    () => [...new Set(listings.map((l) => l.funding.required.currency))].sort().map((c) => ({ value: c, label: c })),
    [listings]
  )

  return (
    <div className="space-y-6">
      <Field id={id("country")} label="Country">
        <SimpleSelect
          id={id("country")}
          value={filters.country}
          onValueChange={(country) => onChange({ country })}
          options={countryOptions}
          allowClear="Any country"
        />
      </Field>
      <Field id={id("city")} label="City">
        <Input
          id={id("city")}
          value={filters.city}
          placeholder="Any city"
          onChange={(event) => onChange({ city: event.target.value })}
        />
      </Field>
      <Field id={id("category")} label="Industry">
        <SimpleSelect
          id={id("category")}
          value={filters.category}
          onValueChange={(category) => onChange({ category })}
          options={categories.filter((c) => c.isActive).map((c) => ({ value: c.slug, label: c.name }))}
          allowClear="Any industry"
        />
      </Field>
      <Field id={id("opportunity")} label="Looking for">
        <SimpleSelect
          id={id("opportunity")}
          value={filters.opportunity}
          onValueChange={(opportunity) => onChange({ opportunity })}
          options={OPPORTUNITY_TYPES.map((value) => ({ value, label: OPPORTUNITY_LABELS[value] }))}
          allowClear="Any opportunity"
        />
      </Field>
      <Field id={id("stage")} label="Business stage">
        <SimpleSelect
          id={id("stage")}
          value={filters.stage}
          onValueChange={(stage) => onChange({ stage })}
          options={BUSINESS_STAGES.map((value) => ({ value, label: STAGE_LABELS[value] }))}
          allowClear="Any stage"
        />
      </Field>
      <div className="h-px bg-border" />
      <Field id={id("max")} label="Total funding needed">
        <SimpleSelect
          id={id("max")}
          value={filters.maxFundingUsd ? String(filters.maxFundingUsd) : ""}
          onValueChange={(v) => onChange({ maxFundingUsd: v ? Number(v) : null })}
          options={FUNDING_CAPS.map((v) => ({ value: String(v), label: `Up to ${usd(v)}` }))}
          allowClear="Any amount"
        />
      </Field>
      <Field id={id("ticket")} label="I can invest up to">
        <SimpleSelect
          id={id("ticket")}
          value={filters.minTicketUsd ? String(filters.minTicketUsd) : ""}
          onValueChange={(v) => onChange({ minTicketUsd: v ? Number(v) : null })}
          options={TICKET_SIZES.map((v) => ({ value: String(v), label: usd(v) }))}
          allowClear="Any ticket size"
        />
      </Field>
      <Field id={id("revenue")} label="Yearly revenue">
        <SimpleSelect
          id={id("revenue")}
          value={filters.revenue}
          onValueChange={(revenue) => onChange({ revenue: revenue as DiscoveryFilters["revenue"] })}
          options={[
            { value: "under_100k", label: "Under USD 100K" },
            { value: "100k_1m", label: "USD 100K to 1M" },
            { value: "over_1m", label: "Over USD 1M" },
          ]}
          allowClear="Any revenue"
        />
      </Field>
      <Field id={id("equity")} label="Equity offered">
        <SimpleSelect
          id={id("equity")}
          value={filters.equity}
          onValueChange={(equity) => onChange({ equity: equity as DiscoveryFilters["equity"] })}
          options={[
            { value: "any", label: "Offers equity" },
            { value: "20_plus", label: "20% or more" },
          ]}
          allowClear="Any"
        />
      </Field>
      <Field id={id("currency")} label="Listing currency">
        <SimpleSelect
          id={id("currency")}
          value={filters.currency}
          onValueChange={(currency) => onChange({ currency })}
          options={currencyOptions}
          allowClear="Any currency"
        />
      </Field>
      <div className="h-px bg-border" />
      <div className="space-y-3">
        {(
          [
            ["featured", "Featured only"],
            ["video", "Has a video pitch"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} htmlFor={id(key)} className="flex cursor-pointer items-center gap-3 text-sm text-ink">
            <Checkbox id={id(key)} checked={filters[key]} onCheckedChange={(checked) => onChange({ [key]: checked === true })} />
            {label}
          </label>
        ))}
      </div>
    </div>
  )
}
