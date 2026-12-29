"use client"

import { MessageSquareIcon } from "lucide-react"
import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { UserAvatar } from "@/components/shared/user-avatar"
import { useMyConversations } from "@/demo/hooks"
import { useDemoStore } from "@/demo/store"
import { formatRelative } from "@/lib/format"
import { cn } from "@/lib/utils"

export function ConversationPreviewList({ limit = 3 }: { limit?: number }) {
  const conversations = useMyConversations().slice(0, limit)
  const users = useDemoStore((s) => s.users)
  const listings = useDemoStore((s) => s.listings)

  if (conversations.length === 0) {
    return (
      <div className="p-6">
        <EmptyState icon={MessageSquareIcon} title="No conversations yet" description="Conversations open once a request is accepted." />
      </div>
    )
  }

  return (
    <ul className="divide-y divide-border">
      {conversations.map(({ conversation, last, unread, otherId }) => {
        const other = users.find((u) => u.id === otherId)
        const listing = listings.find((l) => l.id === conversation.listingId)
        return (
          <li key={conversation.id}>
            <Link href={`/messages?c=${conversation.id}`} className="flex items-start gap-3 px-6 py-4 transition-colors hover:bg-sand/50">
              <UserAvatar name={other?.name ?? "Member"} src={other?.avatar} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className={cn("truncate text-sm", unread ? "font-semibold text-ink" : "font-medium text-ink")}>
                    {other?.name} <span className="font-normal text-muted-foreground">· {listing?.businessName}</span>
                  </p>
                  {last && <span className="shrink-0 text-xs text-muted-foreground">{formatRelative(last.createdAt)}</span>}
                </div>
                <p className={cn("truncate text-sm", unread ? "text-ink" : "text-muted-foreground")}>{last?.body}</p>
              </div>
              {unread > 0 && (
                <span className="mt-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1.5 text-[11px] font-semibold text-ink">
                  {unread}
                </span>
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
