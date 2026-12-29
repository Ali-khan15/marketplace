import type { IsoDateTime } from "@/lib/format"

/** A conversation only exists after a business owner accepts a connection request. */
export interface Conversation {
  id: string
  listingId: string
  requestId: string
  participantIds: [string, string]
  lastReadAt: Record<string, IsoDateTime | undefined>
  createdAt: IsoDateTime
}

export interface Message {
  id: string
  conversationId: string
  senderId: string
  body: string
  createdAt: IsoDateTime
}
