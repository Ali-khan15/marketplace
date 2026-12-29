"use client"

import { ArrowLeftIcon, LockIcon, MessageSquareIcon, SendIcon } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import { useShallow } from "zustand/react/shallow"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { BusinessLogo } from "@/components/shared/business-logo"
import { EmptyState } from "@/components/shared/empty-state"
import { UserAvatar } from "@/components/shared/user-avatar"
import { useMyConversations, useSession } from "@/demo/hooks"
import { useActions, useDemoStore } from "@/demo/store"
import { formatDateTime, formatRelative } from "@/lib/format"
import { cn, errorMessage } from "@/lib/utils"

export function Inbox() {
  const router = useRouter()
  const pathname = usePathname()
  const selectedId = useSearchParams().get("c")
  const conversations = useMyConversations()
  const users = useDemoStore((s) => s.users)
  const listings = useDemoStore((s) => s.listings)
  const selected = conversations.find((c) => c.conversation.id === selectedId)

  return (
    <div className="container-page pt-28 pb-16 sm:pt-32">
      <div className="mb-6 flex items-end justify-between">
        <div className="space-y-1">
          <p className="eyebrow">Messages</p>
          <h1 className="font-display text-4xl text-ink sm:text-5xl">Conversations</h1>
        </div>
        <p className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
          <LockIcon className="size-3.5" aria-hidden="true" /> Private between you and the other party
        </p>
      </div>
      <div className="grid h-[min(72vh,760px)] overflow-hidden rounded-2xl border border-border bg-card shadow-lift md:grid-cols-[340px_minmax(0,1fr)]">
        <nav aria-label="Conversations" className={cn("min-h-0 overflow-y-auto border-r border-border", selected && "hidden md:block")}>
          {conversations.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={MessageSquareIcon} title="No conversations yet" description="A conversation opens when an owner accepts a connection request." />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {conversations.map(({ conversation, last, unread, otherId }) => {
                const other = users.find((u) => u.id === otherId)
                const listing = listings.find((l) => l.id === conversation.listingId)
                const active = conversation.id === selectedId
                return (
                  <li key={conversation.id}>
                    <button
                      type="button"
                      onClick={() => router.replace(`${pathname}?c=${conversation.id}`, { scroll: false })}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "flex w-full items-start gap-3 px-5 py-4 text-left transition-colors",
                        active ? "bg-gold-soft/60" : "hover:bg-sand/60"
                      )}
                    >
                      <UserAvatar name={other?.name ?? "Member"} src={other?.avatar} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className={cn("truncate text-sm text-ink", unread ? "font-semibold" : "font-medium")}>{other?.name}</span>
                          {last && <span className="shrink-0 text-[11px] text-muted-foreground">{formatRelative(last.createdAt)}</span>}
                        </span>
                        <span className="block truncate text-xs text-gold-deep">{listing?.businessName}</span>
                        <span className={cn("mt-0.5 block truncate text-sm", unread ? "text-ink" : "text-muted-foreground")}>{last?.body ?? "Say hello"}</span>
                      </span>
                      {unread > 0 && (
                        <span className="mt-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1.5 text-[11px] font-semibold text-ink">{unread}</span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </nav>
        <div className={cn("min-h-0", !selected && "hidden md:flex")}>
          {selected ? (
            <Thread key={selected.conversation.id} conversationId={selected.conversation.id} otherId={selected.otherId} listingId={selected.conversation.listingId} />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-10">
              <EmptyState icon={MessageSquareIcon} title="Choose a conversation" description="Pick someone on the left to read and reply." className="border-0 bg-transparent" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Thread({ conversationId, otherId, listingId }: { conversationId: string; otherId: string; listingId: string }) {
  const session = useSession()!
  const actions = useActions()
  const pathname = usePathname()
  const [allMessages, users, listings] = useDemoStore(useShallow((s) => [s.messages, s.users, s.listings] as const))
  const messages = useMemo(() => allMessages.filter((m) => m.conversationId === conversationId), [allMessages, conversationId])
  const other = users.find((u) => u.id === otherId)
  const listing = listings.find((l) => l.id === listingId)
  const [body, setBody] = useState("")
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    actions.messaging.markConversationRead(conversationId)
  }, [conversationId, messages.length, actions])

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" })
  }, [messages.length])

  function send() {
    try {
      actions.messaging.sendMessage(conversationId, body)
      setBody("")
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  return (
    <div className="flex h-full w-full flex-col">
      <header className="flex items-center gap-3 border-b border-border px-5 py-4">
        <Link href={pathname} className="inline-flex size-9 items-center justify-center rounded-full hover:bg-sand md:hidden" aria-label="Back to conversations">
          <ArrowLeftIcon className="size-4" />
        </Link>
        <UserAvatar name={other?.name ?? "Member"} src={other?.avatar} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-ink">{other?.name}</p>
          <p className="truncate text-xs text-muted-foreground">{other?.headline ?? "Publically member"}</p>
        </div>
        {listing && (
          <Link href={`/businesses/${listing.slug}`} className="hidden items-center gap-2 rounded-full border border-border py-1 pr-3 pl-1 text-xs font-medium text-ink hover:border-gold sm:inline-flex">
            <BusinessLogo logo={listing.logo} name={listing.businessName} size="sm" className="size-7 rounded-full text-sm" />
            {listing.businessName}
          </Link>
        )}
      </header>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-[linear-gradient(180deg,var(--ivory),white)] px-5 py-6" aria-live="polite">
        <p className="mx-auto max-w-md rounded-full bg-sand px-4 py-1.5 text-center text-xs text-muted-foreground">
          Connection accepted. Agree any terms directly. Publically never handles investment money.
        </p>
        {messages.map((message) => {
          const mine = message.senderId === session.id
          return (
            <div key={message.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div className={cn("max-w-[78%] space-y-1", mine && "items-end text-right")}>
                <p
                  className={cn(
                    "inline-block rounded-2xl px-4 py-2.5 text-left text-sm leading-relaxed whitespace-pre-wrap",
                    mine ? "rounded-br-md bg-ink text-ivory" : "rounded-bl-md border border-border bg-card text-ink"
                  )}
                >
                  {message.body}
                </p>
                <p className="px-1 text-[11px] text-muted-foreground">{formatDateTime(message.createdAt)}</p>
              </div>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
        className="flex items-end gap-3 border-t border-border p-4"
      >
        <label htmlFor="message-body" className="sr-only">Write a message</label>
        <Textarea
          id="message-body"
          rows={1}
          value={body}
          placeholder={`Message ${other?.name.split(" ")[0] ?? ""}…`}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              send()
            }
          }}
          className="max-h-40 min-h-11 resize-none"
        />
        <Button type="submit" size="icon" aria-label="Send message" disabled={!body.trim()}>
          <SendIcon />
        </Button>
      </form>
    </div>
  )
}
