"use client"

import { CheckIcon, InboxIcon, MessageSquareIcon, XIcon } from "lucide-react"
import Link from "next/link"
import { useMemo } from "react"
import { toast } from "sonner"
import { useShallow } from "zustand/react/shallow"
import { Button, buttonVariants } from "@/components/ui/button"
import { EmptyState } from "@/components/shared/empty-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { UserAvatar } from "@/components/shared/user-avatar"
import { useActions, useDemoStore } from "@/demo/store"
import { countryName } from "@/lib/countries"
import { formatRelative } from "@/lib/format"
import { cn, errorMessage } from "@/lib/utils"
import { INTENT_SHORT_LABELS } from "../types"

/** Requests from investors to the signed-in owner, newest first, pending on top. */
export function IncomingRequests({ limit }: { limit?: number }) {
  const actions = useActions()
  const [userId, requests, users, listings] = useDemoStore(
    useShallow((s) => [s.sessionUserId, s.requests, s.users, s.listings] as const)
  )
  const rows = useMemo(
    () =>
      requests
        .filter((r) => r.ownerId === userId && r.status !== "withdrawn")
        .sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending") || b.createdAt.localeCompare(a.createdAt))
        .slice(0, limit),
    [requests, userId, limit]
  )

  if (rows.length === 0) {
    return (
      <div className="p-6">
        <EmptyState icon={InboxIcon} title="No requests yet" description="When an investor contacts you, it appears here and in your email." />
      </div>
    )
  }

  function respond(id: string, decision: "accepted" | "declined", name: string) {
    try {
      actions.connections.respondToRequest(id, decision)
      toast.success(decision === "accepted" ? `Connected with ${name}` : "Request declined", {
        description: decision === "accepted" ? "You can now message each other. They've been notified by email." : "They've been notified politely.",
      })
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  return (
    <ul className="divide-y divide-border">
      {rows.map((request) => {
        const investor = users.find((u) => u.id === request.investorId)
        const listing = listings.find((l) => l.id === request.listingId)
        if (!investor) return null
        return (
          <li key={request.id} className={cn("space-y-4 p-6", request.status === "pending" && "bg-gold-soft/25")}>
            <div className="flex flex-wrap items-start gap-4">
              <UserAvatar name={investor.name} src={investor.avatar} />
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="font-medium text-ink">
                  {investor.name}
                  <span className="font-normal text-muted-foreground"> · {countryName(investor.countryCode)}</span>
                </p>
                <p className="text-sm text-muted-foreground">
                  {investor.headline ?? "Investor"} · about {listing?.businessName}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge tone="gold">{INTENT_SHORT_LABELS[request.intent]}</StatusBadge>
                <span className="text-xs text-muted-foreground">{formatRelative(request.createdAt)}</span>
              </div>
            </div>
            {request.message && (
              <blockquote className="rounded-xl border-l-2 border-gold bg-card px-4 py-3 text-sm leading-relaxed text-ink/80">
                {request.message}
              </blockquote>
            )}
            <div className="flex flex-wrap items-center gap-2">
              {request.status === "pending" && (
                <>
                  <Button size="sm" onClick={() => respond(request.id, "accepted", investor.name)}>
                    <CheckIcon /> Accept
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => respond(request.id, "declined", investor.name)}>
                    <XIcon /> Decline
                  </Button>
                  <span className="text-xs text-muted-foreground">Accepting shares your &ldquo;connections only&rdquo; documents.</span>
                </>
              )}
              {request.status === "accepted" && (
                <>
                  <StatusBadge tone="success" dot>Accepted</StatusBadge>
                  <Link href={`/messages?c=${request.conversationId}`} className={buttonVariants({ size: "sm", variant: "outline" })}>
                    <MessageSquareIcon /> Message
                  </Link>
                </>
              )}
              {request.status === "declined" && <StatusBadge>Declined</StatusBadge>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
