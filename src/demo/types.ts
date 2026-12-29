import type { Category } from "@/modules/categories/types"
import type { ConnectionRequest } from "@/modules/connections/types"
import type { Listing } from "@/modules/listings/types"
import type { Conversation, Message } from "@/modules/messaging/types"
import type { AuditEntry, Report } from "@/modules/moderation/types"
import type { AppNotification, OutboundEmail } from "@/modules/notifications/types"
import type { ListingView, SavedListing } from "@/modules/saved/types"
import type { User } from "@/modules/users/types"

/**
 * The complete demo dataset. Each collection maps 1:1 to a database table in
 * the real backend, so swapping this layer for API calls doesn't touch the UI.
 */
export interface DemoData {
  sessionUserId: string | null
  users: User[]
  categories: Category[]
  listings: Listing[]
  saved: SavedListing[]
  views: ListingView[]
  requests: ConnectionRequest[]
  conversations: Conversation[]
  messages: Message[]
  notifications: AppNotification[]
  emails: OutboundEmail[]
  reports: Report[]
  audit: AuditEntry[]
}

/** Raised when an action is not allowed, mirroring a 401/403/422 from the API. */
export class DemoError extends Error {
  constructor(
    message: string,
    readonly code: "unauthenticated" | "forbidden" | "invalid" | "not_found" = "invalid"
  ) {
    super(message)
    this.name = "DemoError"
  }
}
