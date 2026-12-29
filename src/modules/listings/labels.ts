import type { BusinessStage, DocumentVisibility, ListingStatus, OpportunityType } from "./types"

export const STAGE_LABELS: Record<BusinessStage, string> = {
  idea: "Idea / Concept",
  startup: "Startup",
  operating: "Operating business",
  established: "Established business",
  expansion: "Expansion stage",
}

export const OPPORTUNITY_LABELS: Record<OpportunityType, string> = {
  startup_investment: "Startup investment",
  business_expansion: "Business expansion",
  equity_partnership: "Equity partnership",
  joint_venture: "Joint venture",
  franchise: "Franchise opportunity",
  acquisition: "Business acquisition",
  business_sale: "Business for sale",
  strategic_partnership: "Strategic partnership",
  other: "Other commercial opportunity",
}

export const OPPORTUNITY_DESCRIPTIONS: Record<OpportunityType, string> = {
  startup_investment: "Capital to launch or reach the next milestone.",
  business_expansion: "Funding to grow an existing operation.",
  equity_partnership: "A partner who takes an ownership stake.",
  joint_venture: "Two businesses sharing a project and its returns.",
  franchise: "Investors or operators to open new locations.",
  acquisition: "You want to buy another business.",
  business_sale: "You are selling all or part of the business.",
  strategic_partnership: "A partner for distribution, supply or reach.",
  other: "Any other commercial arrangement.",
}

export const STATUS_LABELS: Record<ListingStatus, string> = {
  draft: "Draft",
  pending: "Pending approval",
  published: "Published",
  rejected: "Rejected",
  paused: "Paused",
  expired: "Expired",
}

export const VISIBILITY_LABELS: Record<DocumentVisibility, string> = {
  public: "Open to everyone",
  connections: "Shared once the owner accepts you",
  private: "Private",
}
