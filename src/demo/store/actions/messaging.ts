import { createId } from "@/lib/format"
import { DemoError } from "../../types"
import { notify, nowIso, requireUser, type GetState, type SetState } from "../context"

const MAX_MESSAGE_LENGTH = 4000

export function createMessagingActions(set: SetState, get: GetState) {
  return {
    sendMessage(conversationId: string, body: string) {
      const state = get()
      const user = requireUser(state)
      const conversation = state.conversations.find((c) => c.id === conversationId)
      if (!conversation || !conversation.participantIds.includes(user.id)) {
        throw new DemoError("Conversation not found.", "not_found")
      }
      const text = body.trim()
      if (!text) throw new DemoError("Write a message first.")
      if (text.length > MAX_MESSAGE_LENGTH) throw new DemoError("This message is too long.")

      const createdAt = nowIso()
      const recipientId = conversation.participantIds.find((id) => id !== user.id)!
      const next = {
        ...state,
        messages: [...state.messages, { id: createId("m"), conversationId, senderId: user.id, body: text, createdAt }],
        conversations: state.conversations.map((c) =>
          c.id === conversationId ? { ...c, lastReadAt: { ...c.lastReadAt, [user.id]: createdAt } } : c
        ),
      }
      set({
        messages: next.messages,
        conversations: next.conversations,
        ...notify(next, {
          userId: recipientId,
          type: "message_received",
          title: `New message from ${user.name}`,
          body: text.length > 120 ? `${text.slice(0, 117)}…` : text,
          href: `/messages?c=${conversationId}`,
        }),
      })
    },

    markConversationRead(conversationId: string) {
      const state = get()
      const userId = state.sessionUserId
      if (!userId) return
      set((s) => ({
        conversations: s.conversations.map((c) =>
          c.id === conversationId ? { ...c, lastReadAt: { ...c.lastReadAt, [userId]: nowIso() } } : c
        ),
        notifications: s.notifications.map((n) =>
          n.userId === userId && !n.readAt && n.href === `/messages?c=${conversationId}` ? { ...n, readAt: nowIso() } : n
        ),
      }))
    },

    markNotificationRead(id: string) {
      set((s) => ({ notifications: s.notifications.map((n) => (n.id === id && !n.readAt ? { ...n, readAt: nowIso() } : n)) }))
    },

    markAllNotificationsRead() {
      const userId = get().sessionUserId
      set((s) => ({
        notifications: s.notifications.map((n) => (n.userId === userId && !n.readAt ? { ...n, readAt: nowIso() } : n)),
      }))
    },
  }
}
