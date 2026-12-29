import type { IsoDateTime } from "@/lib/format"

export interface Report {
  id: string
  listingId: string
  reporterId: string
  reason: string
  status: "open" | "actioned" | "dismissed"
  createdAt: IsoDateTime
}

export interface AuditEntry {
  id: string
  actorId: string
  action: string
  target: string
  createdAt: IsoDateTime
}
