import type { IsoDateTime } from "@/lib/format"

export const INTENTS = ["invest", "partnership", "franchise", "acquire", "information"] as const
export type Intent = (typeof INTENTS)[number]

export const INTENT_LABELS: Record<Intent, string> = {
  invest: "I'm interested in investing",
  partnership: "Interested in a partnership",
  franchise: "Interested in franchising",
  acquire: "Interested in acquiring this business",
  information: "Request more information",
}

export const INTENT_SHORT_LABELS: Record<Intent, string> = {
  invest: "Investing",
  partnership: "Partnership",
  franchise: "Franchising",
  acquire: "Acquisition",
  information: "More information",
}

export type ConnectionStatus = "pending" | "accepted" | "declined" | "withdrawn"

export interface ConnectionRequest {
  id: string
  listingId: string
  investorId: string
  ownerId: string
  intent: Intent
  message: string
  status: ConnectionStatus
  conversationId?: string
  createdAt: IsoDateTime
  respondedAt?: IsoDateTime
}
