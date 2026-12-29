import type { IsoDateTime } from "@/lib/format"

export const NOTIFICATION_TYPES = [
  "listing_approved",
  "listing_rejected",
  "listing_submitted",
  "interest_received",
  "request_accepted",
  "request_declined",
  "message_received",
  "welcome",
] as const
export type NotificationType = (typeof NOTIFICATION_TYPES)[number]

export interface AppNotification {
  id: string
  userId: string
  type: NotificationType
  title: string
  body: string
  href: string
  createdAt: IsoDateTime
  readAt?: IsoDateTime
}

/** Every notification is also emailed. The demo keeps an outbox instead of sending. */
export interface OutboundEmail {
  id: string
  to: string
  subject: string
  preview: string
  createdAt: IsoDateTime
}
