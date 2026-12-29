import { toUsd } from "@/lib/fx"
import type { Listing } from "@/modules/listings/types"

/**
 * Discovery filters, serialised to and from the URL so every search can be
 * shared or bookmarked. The same shape becomes the query of the search API.
 */
export interface DiscoveryFilters {
  q: string
  country: string
  city: string
  category: string
  stage: string
  opportunity: string
  currency: string
  /** Upper bound on funding needed, in USD, so listings in any currency can be compared. */
  maxFundingUsd: number | null
  /** Smallest ticket the investor is prepared to write, in USD. */
  minTicketUsd: number | null
  revenue: "" | "under_100k" | "100k_1m" | "over_1m"
  equity: "" | "any" | "20_plus"
  featured: boolean
  video: boolean
  sort: "featured" | "newest" | "funding_asc" | "funding_desc"
}

export const DEFAULT_FILTERS: DiscoveryFilters = {
  q: "",
  country: "",
  city: "",
  category: "",
  stage: "",
  opportunity: "",
  currency: "",
  maxFundingUsd: null,
  minTicketUsd: null,
  revenue: "",
  equity: "",
  featured: false,
  video: false,
  sort: "featured",
}

const num = (value: string | null) => {
  if (!value) return null
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

export function parseFilters(params: URLSearchParams): DiscoveryFilters {
  const pick = <T extends string>(key: string, allowed: readonly T[], fallback: T): T => {
    const value = params.get(key) as T | null
    return value && allowed.includes(value) ? value : fallback
  }
  return {
    q: params.get("q") ?? "",
    country: params.get("country") ?? "",
    city: params.get("city") ?? "",
    category: params.get("category") ?? "",
    stage: params.get("stage") ?? "",
    opportunity: params.get("opportunity") ?? "",
    currency: params.get("currency") ?? "",
    maxFundingUsd: num(params.get("max")),
    minTicketUsd: num(params.get("ticket")),
    revenue: pick("revenue", ["", "under_100k", "100k_1m", "over_1m"], ""),
    equity: pick("equity", ["", "any", "20_plus"], ""),
    featured: params.get("featured") === "1",
    video: params.get("video") === "1",
    sort: pick("sort", ["featured", "newest", "funding_asc", "funding_desc"], "featured"),
  }
}

export function serializeFilters(filters: DiscoveryFilters): string {
  const params = new URLSearchParams()
  const set = (key: string, value: string | number | null | boolean) => {
    if (value === "" || value === null || value === false) return
    params.set(key, value === true ? "1" : String(value))
  }
  set("q", filters.q.trim())
  set("country", filters.country)
  set("city", filters.city.trim())
  set("category", filters.category)
  set("stage", filters.stage)
  set("opportunity", filters.opportunity)
  set("currency", filters.currency)
  set("max", filters.maxFundingUsd)
  set("ticket", filters.minTicketUsd)
  set("revenue", filters.revenue)
  set("equity", filters.equity)
  set("featured", filters.featured)
  set("video", filters.video)
  if (filters.sort !== "featured") set("sort", filters.sort)
  return params.toString()
}

/** Number of filters the user has set, excluding sort order. */
export function activeFilterCount(filters: DiscoveryFilters): number {
  const { sort: _sort, ...rest } = filters
  return Object.entries(rest).filter(([key, value]) => value !== DEFAULT_FILTERS[key as keyof DiscoveryFilters]).length
}

interface FilterContext {
  categorySlugToId: Map<string, string>
  categoryNameById: Map<string, string>
}

export function applyFilters(listings: Listing[], filters: DiscoveryFilters, ctx: FilterContext): Listing[] {
  const q = filters.q.trim().toLowerCase()
  const categoryId = filters.category ? ctx.categorySlugToId.get(filters.category) : undefined

  const result = listings.filter((l) => {
    if (q) {
      const haystack = [l.businessName, l.summary, l.city, ctx.categoryNameById.get(l.categoryId) ?? ""].join(" ").toLowerCase()
      if (!haystack.includes(q)) return false
    }
    if (filters.country && l.countryCode !== filters.country) return false
    if (filters.city && !l.city.toLowerCase().includes(filters.city.trim().toLowerCase())) return false
    if (filters.category && l.categoryId !== categoryId) return false
    if (filters.stage && l.stage !== filters.stage) return false
    if (filters.opportunity && !l.opportunityTypes.includes(filters.opportunity as Listing["opportunityTypes"][number])) return false
    if (filters.currency && l.funding.required.currency !== filters.currency) return false
    if (filters.maxFundingUsd !== null) {
      const usd = toUsd(l.funding.required)
      if (usd === null || usd > filters.maxFundingUsd) return false
    }
    if (filters.minTicketUsd !== null) {
      // The investor can take part if the listing's smallest ticket fits their budget.
      const minimum = l.funding.minimum ?? l.funding.required
      const usd = toUsd(minimum)
      if (usd === null || usd > filters.minTicketUsd) return false
    }
    if (filters.revenue) {
      const usd = l.financials.revenue ? toUsd(l.financials.revenue) : null
      if (usd === null) return false
      if (filters.revenue === "under_100k" && usd >= 100_000) return false
      if (filters.revenue === "100k_1m" && (usd < 100_000 || usd > 1_000_000)) return false
      if (filters.revenue === "over_1m" && usd <= 1_000_000) return false
    }
    if (filters.equity === "any" && l.funding.equityPercent === undefined) return false
    if (filters.equity === "20_plus" && (l.funding.equityPercent ?? 0) < 20) return false
    if (filters.featured && !l.isFeatured) return false
    if (filters.video && !l.video) return false
    return true
  })

  const fundingUsd = (l: Listing) => toUsd(l.funding.required) ?? 0
  const sorters: Record<DiscoveryFilters["sort"], (a: Listing, b: Listing) => number> = {
    featured: (a, b) => Number(b.isFeatured) - Number(a.isFeatured) || (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""),
    newest: (a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""),
    funding_asc: (a, b) => fundingUsd(a) - fundingUsd(b),
    funding_desc: (a, b) => fundingUsd(b) - fundingUsd(a),
  }
  return result.sort(sorters[filters.sort])
}
