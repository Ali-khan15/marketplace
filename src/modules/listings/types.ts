import type { Money } from "@/lib/money"
import type { IsoDateTime } from "@/lib/format"

export const LISTING_STATUSES = ["draft", "pending", "published", "rejected", "paused", "expired"] as const
export type ListingStatus = (typeof LISTING_STATUSES)[number]

export const BUSINESS_STAGES = ["idea", "startup", "operating", "established", "expansion"] as const
export type BusinessStage = (typeof BUSINESS_STAGES)[number]

export const OPPORTUNITY_TYPES = [
  "startup_investment",
  "business_expansion",
  "equity_partnership",
  "joint_venture",
  "franchise",
  "acquisition",
  "business_sale",
  "strategic_partnership",
  "other",
] as const
export type OpportunityType = (typeof OPPORTUNITY_TYPES)[number]

/** Who may open a supporting document. Private by default. */
export const DOCUMENT_VISIBILITIES = ["public", "connections", "private"] as const
export type DocumentVisibility = (typeof DOCUMENT_VISIBILITIES)[number]

export interface ListingLogo {
  monogram: string
  /** Background colour of the monogram tile. */
  tone: string
  src?: string
}

export interface ListingPhoto {
  id: string
  kind: "business" | "product"
  src: string
  alt: string
}

export interface ListingDocument {
  id: string
  name: string
  kind: "pitch_deck" | "financials" | "legal" | "other"
  format: "PDF" | "PowerPoint"
  sizeLabel: string
  visibility: DocumentVisibility
}

export interface ListingVideo {
  posterSrc: string
  durationSeconds: number
}

export interface FundAllocation {
  label: string
  percent: number
}

export interface FinancialYear {
  year: number
  revenue: Money
  netProfit?: Money
}

export interface ListingFunding {
  required: Money
  minimum?: Money
  maximum?: Money
  valuation?: Money
  equityPercent?: number
  useOfFunds: string
  allocations: FundAllocation[]
  expectedGrowth: string
}

export interface ListingFinancials {
  revenue?: Money
  netProfit?: Money
  history: FinancialYear[]
}

export interface Listing {
  id: string
  slug: string
  ownerId: string
  status: ListingStatus
  businessName: string
  logo: ListingLogo
  /** One or two sentences shown on cards. */
  summary: string
  description: string
  countryCode: string
  city: string
  categoryId: string
  stage: BusinessStage
  opportunityTypes: OpportunityType[]
  website?: string
  socialLinks: { label: string; url: string }[]
  funding: ListingFunding
  financials: ListingFinancials
  coverImage: string
  photos: ListingPhoto[]
  video?: ListingVideo
  documents: ListingDocument[]
  isFeatured: boolean
  stats: { views: number; saves: number; viewsByDay: number[] }
  rejectionReason?: string
  createdAt: IsoDateTime
  updatedAt: IsoDateTime
  submittedAt?: IsoDateTime
  publishedAt?: IsoDateTime
  expiresAt?: IsoDateTime
}
