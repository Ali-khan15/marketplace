import { createId } from "@/lib/format"
import { INTENT_SHORT_LABELS, type Intent } from "@/modules/connections/types"
import type { Conversation } from "@/modules/messaging/types"
import { DemoError } from "../../types"
import { notify, nowIso, requireUser, type GetState, type SetState } from "../context"

export function createConnectionActions(set: SetState, get: GetState) {
  return {
    sendRequest(input: { listingId: string; intent: Intent; message: string }) {
      const state = get()
      const user = requireUser(state)
      if (!user.emailVerified) throw new DemoError("Confirm your email address before contacting businesses.", "forbidden")
      const listing = state.listings.find((l) => l.id === input.listingId)
      if (!listing || listing.status !== "published") throw new DemoError("This listing is not available.", "not_found")
      if (listing.ownerId === user.id) throw new DemoError("This is your own listing.")
      const open = state.requests.find(
        (r) => r.listingId === listing.id && r.investorId === user.id && (r.status === "pending" || r.status === "accepted")
      )
      if (open) throw new DemoError("You already have an open request with this business.")
      if (input.message.length > 1000) throw new DemoError("Keep the message under 1,000 characters.")

      const request = {
        id: createId("r"),
        listingId: listing.id,
        investorId: user.id,
        ownerId: listing.ownerId,
        intent: input.intent,
        message: input.message.trim(),
        status: "pending" as const,
        createdAt: nowIso(),
      }
      const next = { ...state, requests: [request, ...state.requests] }
      set({
        requests: next.requests,
        ...notify(next, {
          userId: listing.ownerId,
          type: "interest_received",
          title: `New interest in ${listing.businessName}`,
          body: `${user.name} · ${INTENT_SHORT_LABELS[input.intent]}. Accept to start a conversation.`,
          href: "/dashboard/business?tab=requests",
        }),
      })
      return request.id
    },

    withdrawRequest(requestId: string) {
      const state = get()
      const user = requireUser(state)
      const request = state.requests.find((r) => r.id === requestId)
      if (!request || request.investorId !== user.id) throw new DemoError("Request not found.", "not_found")
      if (request.status !== "pending") throw new DemoError("Only pending requests can be withdrawn.")
      set((s) => ({ requests: s.requests.map((r) => (r.id === requestId ? { ...r, status: "withdrawn" } : r)) }))
    },

    /** Owner decision. Accepting opens a private conversation and unlocks "connections only" documents. */
    respondToRequest(requestId: string, decision: "accepted" | "declined"): string | undefined {
      const state = get()
      const user = requireUser(state)
      const request = state.requests.find((r) => r.id === requestId)
      if (!request) throw new DemoError("Request not found.", "not_found")
      if (request.ownerId !== user.id) throw new DemoError("Only the business owner can respond.", "forbidden")
      if (request.status !== "pending") throw new DemoError("This request has already been answered.")
      const listing = state.listings.find((l) => l.id === request.listingId)
      const respondedAt = nowIso()

      let conversation: Conversation | undefined
      if (decision === "accepted") {
        conversation = {
          id: createId("c"),
          listingId: request.listingId,
          requestId,
          participantIds: [request.investorId, request.ownerId],
          lastReadAt: { [user.id]: respondedAt },
          createdAt: respondedAt,
        }
      }

      const next = {
        ...state,
        requests: state.requests.map((r) =>
          r.id === requestId ? { ...r, status: decision, respondedAt, conversationId: conversation?.id } : r
        ),
        conversations: conversation ? [conversation, ...state.conversations] : state.conversations,
      }
      set({
        requests: next.requests,
        conversations: next.conversations,
        ...notify(next, {
          userId: request.investorId,
          type: decision === "accepted" ? "request_accepted" : "request_declined",
          title:
            decision === "accepted"
              ? `${user.name} accepted your request`
              : `${listing?.businessName ?? "The business"} declined your request`,
          body:
            decision === "accepted"
              ? `You can now message each other and open shared documents for ${listing?.businessName}.`
              : "You can keep browsing other opportunities.",
          href: decision === "accepted" ? `/messages?c=${conversation!.id}` : "/dashboard/investor?tab=requests",
        }),
      })
      return conversation?.id
    },
  }
}
