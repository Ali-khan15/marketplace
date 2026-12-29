"use client"

import { useMemo } from "react"
import { useShallow } from "zustand/react/shallow"
import type { Listing } from "@/modules/listings/types"
import type { Role, User } from "@/modules/users/types"
import { useDemoStore } from "./store"

export function useSession(): User | null {
  return useDemoStore((s) => s.users.find((u) => u.id === s.sessionUserId) ?? null)
}

export function useHasRole(role: Role): boolean {
  const user = useSession()
  return !!user?.roles.includes(role)
}

export function useUser(id: string | undefined): User | undefined {
  return useDemoStore((s) => s.users.find((u) => u.id === id))
}

export function useCategories() {
  return useDemoStore(useShallow((s) => s.categories))
}

export function useCategoryName(id: string): string {
  return useDemoStore((s) => s.categories.find((c) => c.id === id)?.name ?? "Other")
}

/** Marketplace visibility rule: only approved, live listings are public. */
export function usePublishedListings(): Listing[] {
  const listings = useDemoStore(useShallow((s) => s.listings))
  return useMemo(() => listings.filter((l) => l.status === "published"), [listings])
}

export function useListingBySlug(slug: string): Listing | undefined {
  return useDemoStore((s) => s.listings.find((l) => l.slug === slug))
}

export function useListingById(id: string): Listing | undefined {
  return useDemoStore((s) => s.listings.find((l) => l.id === id))
}

export function useMyListings(): Listing[] {
  const userId = useDemoStore((s) => s.sessionUserId)
  const listings = useDemoStore(useShallow((s) => s.listings))
  return useMemo(() => listings.filter((l) => l.ownerId === userId), [listings, userId])
}

export function useIsSaved(listingId: string): boolean {
  return useDemoStore((s) => s.saved.some((x) => x.userId === s.sessionUserId && x.listingId === listingId))
}

export function useSavedListings(): Listing[] {
  const [userId, saved, listings] = useDemoStore(useShallow((s) => [s.sessionUserId, s.saved, s.listings] as const))
  return useMemo(
    () =>
      saved
        .filter((x) => x.userId === userId)
        .map((x) => listings.find((l) => l.id === x.listingId))
        .filter((l): l is Listing => !!l && l.status === "published"),
    [saved, listings, userId]
  )
}

export function useRecentlyViewed(limit = 6): Listing[] {
  const [userId, views, listings] = useDemoStore(useShallow((s) => [s.sessionUserId, s.views, s.listings] as const))
  return useMemo(
    () =>
      views
        .filter((v) => v.userId === userId)
        .map((v) => listings.find((l) => l.id === v.listingId))
        .filter((l): l is Listing => !!l && l.status === "published")
        .slice(0, limit),
    [views, listings, userId, limit]
  )
}

export function useUnreadNotificationCount(): number {
  return useDemoStore((s) => s.notifications.filter((n) => n.userId === s.sessionUserId && !n.readAt).length)
}

export function useMyNotifications() {
  const [userId, notifications] = useDemoStore(useShallow((s) => [s.sessionUserId, s.notifications] as const))
  return useMemo(() => notifications.filter((n) => n.userId === userId), [notifications, userId])
}

export function useMyConversations() {
  const [userId, conversations, messages] = useDemoStore(
    useShallow((s) => [s.sessionUserId, s.conversations, s.messages] as const)
  )
  return useMemo(() => {
    if (!userId) return []
    return conversations
      .filter((c) => c.participantIds.includes(userId))
      .map((conversation) => {
        const thread = messages.filter((m) => m.conversationId === conversation.id)
        const last = thread.at(-1)
        const lastRead = conversation.lastReadAt[userId]
        const unread = thread.filter((m) => m.senderId !== userId && (!lastRead || m.createdAt > lastRead)).length
        return {
          conversation,
          last,
          unread,
          otherId: conversation.participantIds.find((id) => id !== userId)!,
          updatedAt: last?.createdAt ?? conversation.createdAt,
        }
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [conversations, messages, userId])
}

export function useUnreadMessageCount(): number {
  return useMyConversations().reduce((sum, c) => sum + c.unread, 0)
}

/** Whether the signed-in user may open a document with the given visibility on this listing. */
export function useDocumentAccess(listing: Listing | undefined) {
  const userId = useDemoStore((s) => s.sessionUserId)
  const hasAcceptedConnection = useDemoStore(
    (s) =>
      !!listing &&
      s.requests.some((r) => r.listingId === listing.id && r.investorId === s.sessionUserId && r.status === "accepted")
  )
  const isOwner = !!listing && listing.ownerId === userId
  return {
    isOwner,
    canOpen: (visibility: "public" | "connections" | "private") =>
      isOwner || visibility === "public" || (visibility === "connections" && hasAcceptedConnection),
  }
}
