import { money, toMajor } from "@/lib/money"
import type { ListingInput } from "@/demo/store/actions/listings"
import type { BusinessStage, DocumentVisibility, Listing, ListingDocument, ListingPhoto, OpportunityType } from "../types"

/** Placeholder cover for drafts saved before any photo is added. */
const DEFAULT_COVER = "/images/site/office.jpg"

export const LOGO_TONES = ["#1f2f4a", "#3b4a2f", "#1f4f6b", "#6b3a5a", "#7a4b1e", "#1e4d4a", "#5a3825", "#4a2a4f"] as const

/** What the wizard edits. Numbers stay as strings while typing and are parsed on save. */
export interface ListingDraft {
  businessName: string
  summary: string
  description: string
  categoryId: string
  countryCode: string
  city: string
  stage: BusinessStage | ""
  website: string
  logoTone: string
  opportunityTypes: OpportunityType[]
  currency: string
  required: string
  minimum: string
  maximum: string
  valuation: string
  revenue: string
  netProfit: string
  equityPercent: string
  useOfFunds: string
  allocations: { label: string; percent: string }[]
  expectedGrowth: string
  photos: ListingPhoto[]
  video?: { name: string; durationSeconds: number; sizeLabel: string }
  documents: ListingDocument[]
}

export const EMPTY_DRAFT: ListingDraft = {
  businessName: "",
  summary: "",
  description: "",
  categoryId: "",
  countryCode: "",
  city: "",
  stage: "",
  website: "",
  logoTone: LOGO_TONES[0],
  opportunityTypes: [],
  currency: "",
  required: "",
  minimum: "",
  maximum: "",
  valuation: "",
  revenue: "",
  netProfit: "",
  equityPercent: "",
  useOfFunds: "",
  allocations: [{ label: "", percent: "100" }],
  expectedGrowth: "",
  photos: [],
  documents: [],
}

export const STEPS = [
  { key: "business", title: "Business", description: "Who you are" },
  { key: "opportunity", title: "Opportunity", description: "What you need" },
  { key: "finances", title: "Finances", description: "The numbers" },
  { key: "media", title: "Presentation", description: "Photos, video, documents" },
  { key: "review", title: "Publish", description: "Preview and submit" },
] as const

export type StepKey = (typeof STEPS)[number]["key"]
export type DraftErrors = Partial<Record<string, string>>

/** Accepts "1,250,000" or "1 250 000"; returns NaN when the value isn't a number. */
export function parseAmount(value: string): number {
  const clean = value.replace(/[\s,]/g, "")
  return clean === "" ? NaN : Number(clean)
}

const isPositive = (value: string) => Number.isFinite(parseAmount(value)) && parseAmount(value) > 0
const isOptionalAmount = (value: string) => value.trim() === "" || (Number.isFinite(parseAmount(value)) && parseAmount(value) >= 0)

export function validateStep(step: StepKey, d: ListingDraft): DraftErrors {
  const e: DraftErrors = {}
  if (step === "business") {
    if (d.businessName.trim().length < 2) e.businessName = "Enter the business name."
    if (!d.categoryId) e.categoryId = "Choose an industry."
    if (!d.countryCode) e.countryCode = "Choose a country."
    if (d.city.trim().length < 2) e.city = "Enter the city."
    if (!d.stage) e.stage = "Choose the business stage."
    if (d.summary.trim().length < 20) e.summary = "Write at least one full sentence (20+ characters)."
    if (d.summary.length > 180) e.summary = "Keep the summary under 180 characters."
    if (d.description.trim().length < 80) e.description = "Describe the business in a little more detail (80+ characters)."
    if (d.website && !/^https?:\/\/\S+\.\S+/.test(d.website)) e.website = "Start the address with https://"
  }
  if (step === "opportunity" && d.opportunityTypes.length === 0) e.opportunityTypes = "Choose at least one."
  if (step === "finances") {
    if (!d.currency) e.currency = "Choose the currency."
    if (!isPositive(d.required)) e.required = "Enter the total amount you need."
    for (const key of ["minimum", "maximum", "valuation", "revenue", "netProfit"] as const) {
      if (!isOptionalAmount(d[key])) e[key] = "Enter a number, or leave it empty."
    }
    if (isPositive(d.minimum) && isPositive(d.required) && parseAmount(d.minimum) > parseAmount(d.required)) {
      e.minimum = "Can't be more than the total needed."
    }
    if (isPositive(d.minimum) && isPositive(d.maximum) && parseAmount(d.minimum) > parseAmount(d.maximum)) {
      e.maximum = "Must be at least the smallest investment."
    }
    if (d.equityPercent && !(Number(d.equityPercent) > 0 && Number(d.equityPercent) <= 100)) e.equityPercent = "Between 0 and 100."
    if (d.useOfFunds.trim().length < 10) e.useOfFunds = "Tell investors how the money will be used."
    const total = d.allocations.reduce((sum, a) => sum + (Number(a.percent) || 0), 0)
    if (d.allocations.some((a) => !a.label.trim())) e.allocations = "Give every line a name."
    else if (total !== 100) e.allocations = `The split adds up to ${total}%. It needs to be 100%.`
  }
  if (step === "media" && d.photos.length === 0) e.photos = "Add at least one photograph. Listings with photos get far more attention."
  return e
}

const optionalMoney = (value: string, currency: string) => (isPositive(value) ? money(parseAmount(value), currency) : undefined)

export function draftToInput(d: ListingDraft): ListingInput {
  const name = d.businessName.trim()
  const cover = d.photos[0]?.src ?? DEFAULT_COVER
  return {
    businessName: name,
    summary: d.summary.trim(),
    description: d.description.trim(),
    countryCode: d.countryCode,
    city: d.city.trim(),
    categoryId: d.categoryId,
    stage: (d.stage || "idea") as BusinessStage,
    opportunityTypes: d.opportunityTypes,
    website: d.website.trim() || undefined,
    logo: { monogram: (name[0] ?? "P").toUpperCase(), tone: d.logoTone },
    funding: {
      required: money(isPositive(d.required) ? parseAmount(d.required) : 0, d.currency || "USD"),
      minimum: optionalMoney(d.minimum, d.currency),
      maximum: optionalMoney(d.maximum, d.currency),
      valuation: optionalMoney(d.valuation, d.currency),
      equityPercent: d.equityPercent ? Number(d.equityPercent) : undefined,
      useOfFunds: d.useOfFunds.trim(),
      allocations: d.allocations.filter((a) => a.label.trim()).map((a) => ({ label: a.label.trim(), percent: Number(a.percent) || 0 })),
      expectedGrowth: d.expectedGrowth.trim(),
    },
    financials: {
      revenue: optionalMoney(d.revenue, d.currency),
      netProfit: optionalMoney(d.netProfit, d.currency),
      history: [],
    },
    coverImage: cover,
    photos: d.photos,
    video: d.video && cover ? { posterSrc: cover, durationSeconds: Math.round(d.video.durationSeconds) } : undefined,
    documents: d.documents,
  }
}

const amount = (m?: { amountMinor: number; currency: string }) => (m ? String(toMajor(m)) : "")

export function listingToDraft(l: Listing): ListingDraft {
  return {
    businessName: l.businessName,
    summary: l.summary,
    description: l.description,
    categoryId: l.categoryId,
    countryCode: l.countryCode,
    city: l.city,
    stage: l.stage,
    website: l.website ?? "",
    logoTone: l.logo.tone,
    opportunityTypes: l.opportunityTypes,
    currency: l.funding.required.currency,
    required: amount(l.funding.required),
    minimum: amount(l.funding.minimum),
    maximum: amount(l.funding.maximum),
    valuation: amount(l.funding.valuation),
    revenue: amount(l.financials.revenue),
    netProfit: amount(l.financials.netProfit),
    equityPercent: l.funding.equityPercent?.toString() ?? "",
    useOfFunds: l.funding.useOfFunds,
    allocations: l.funding.allocations.map((a) => ({ label: a.label, percent: String(a.percent) })),
    expectedGrowth: l.funding.expectedGrowth,
    photos: l.photos,
    video: l.video ? { name: "Video pitch", durationSeconds: l.video.durationSeconds, sizeLabel: "" } : undefined,
    documents: l.documents,
  }
}

export function newDocument(name: string, sizeLabel: string, kind: ListingDocument["kind"], visibility: DocumentVisibility): ListingDocument {
  return {
    id: `doc_${Math.random().toString(36).slice(2, 10)}`,
    name: name.replace(/\.[^.]+$/, ""),
    kind,
    format: /\.pptx?$/i.test(name) ? "PowerPoint" : "PDF",
    sizeLabel,
    visibility,
  }
}
