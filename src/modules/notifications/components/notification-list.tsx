"use client"

import {
  BellIcon,
  CheckCheckIcon,
  CheckCircle2Icon,
  HandshakeIcon,
  MailIcon,
  MessageSquareIcon,
  SendIcon,
  SparklesIcon,
  XCircleIcon,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/shared/empty-state"
import { useMyNotifications } from "@/demo/hooks"
import { useActions } from "@/demo/store"
import { formatRelative } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { NotificationType } from "../types"

const ICONS: Record<NotificationType, { icon: LucideIcon; tone: string }> = {
  listing_approved: { icon: CheckCircle2Icon, tone: "bg-success-soft text-success" },
  listing_rejected: { icon: XCircleIcon, tone: "bg-danger-soft text-destructive" },
  listing_submitted: { icon: SendIcon, tone: "bg-info-soft text-info" },
  interest_received: { icon: HandshakeIcon, tone: "bg-gold-soft text-gold-deep" },
  request_accepted: { icon: CheckCircle2Icon, tone: "bg-success-soft text-success" },
  request_declined: { icon: XCircleIcon, tone: "bg-muted text-muted-foreground" },
  message_received: { icon: MessageSquareIcon, tone: "bg-info-soft text-info" },
  welcome: { icon: SparklesIcon, tone: "bg-gold-soft text-gold-deep" },
}

export function NotificationList() {
  const notifications = useMyNotifications()
  const actions = useActions()
  const unread = notifications.filter((n) => !n.readAt).length

  return (
    <div className="container-page max-w-3xl pt-28 pb-24 sm:pt-32">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="eyebrow">Notifications</p>
          <h1 className="font-display text-4xl text-ink sm:text-5xl">What&rsquo;s new</h1>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <MailIcon className="size-4" aria-hidden="true" /> Each of these was also sent to your email.
          </p>
        </div>
        {unread > 0 && (
          <Button variant="outline" size="sm" onClick={() => actions.messaging.markAllNotificationsRead()}>
            <CheckCheckIcon /> Mark all as read
          </Button>
        )}
      </div>
      {notifications.length === 0 ? (
        <EmptyState icon={BellIcon} title="You're all caught up" description="We'll let you know when something needs your attention." />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
          {notifications.map((n) => {
            const { icon: Icon, tone } = ICONS[n.type]
            return (
              <li key={n.id}>
                <Link
                  href={n.href}
                  onClick={() => actions.messaging.markNotificationRead(n.id)}
                  className={cn("flex gap-4 px-6 py-5 transition-colors hover:bg-sand/50", !n.readAt && "bg-gold-soft/25")}
                >
                  <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", tone)}>
                    <Icon className="size-[18px]" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 space-y-0.5">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className={cn("text-sm text-ink", !n.readAt ? "font-semibold" : "font-medium")}>{n.title}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{formatRelative(n.createdAt)}</span>
                    </span>
                    <span className="block text-sm leading-relaxed text-muted-foreground">{n.body}</span>
                  </span>
                  {!n.readAt && <span className="mt-2 size-2 shrink-0 rounded-full bg-gold" aria-label="Unread" />}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
