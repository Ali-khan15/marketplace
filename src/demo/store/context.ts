import { createId } from "@/lib/format"
import type { AppNotification, NotificationType } from "@/modules/notifications/types"
import type { Role, User } from "@/modules/users/types"
import { DemoError, type DemoData } from "../types"

export type SetState = (partial: Partial<DemoData> | ((state: DemoData) => Partial<DemoData>)) => void
export type GetState = () => DemoData

export const nowIso = () => new Date().toISOString()

/** Authorisation guards, the same checks the API performs on every request. */
export function requireUser(state: DemoData): User {
  const user = state.users.find((u) => u.id === state.sessionUserId)
  if (!user) throw new DemoError("Please sign in to continue.", "unauthenticated")
  if (user.status === "suspended") throw new DemoError("This account is suspended.", "forbidden")
  return user
}

export function requireRole(state: DemoData, role: Role): User {
  const user = requireUser(state)
  if (!user.roles.includes(role)) throw new DemoError("You don't have access to this action.", "forbidden")
  return user
}

interface NotifyInput {
  userId: string
  type: NotificationType
  title: string
  body: string
  href: string
}

/** Creates the in-app notification and queues the matching email. */
export function notify(state: DemoData, input: NotifyInput): Pick<DemoData, "notifications" | "emails"> {
  const recipient = state.users.find((u) => u.id === input.userId)
  const createdAt = nowIso()
  const notification: AppNotification = { id: createId("n"), createdAt, ...input }
  return {
    notifications: [notification, ...state.notifications],
    emails: recipient
      ? [
          { id: createId("e"), to: recipient.email, subject: input.title, preview: input.body, createdAt },
          ...state.emails,
        ]
      : state.emails,
  }
}

export function audit(state: DemoData, actorId: string, action: string, target: string): Pick<DemoData, "audit"> {
  return { audit: [{ id: createId("a"), actorId, action, target, createdAt: nowIso() }, ...state.audit] }
}
