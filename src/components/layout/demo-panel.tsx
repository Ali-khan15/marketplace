"use client"

import { MailIcon, RotateCcwIcon, SparklesIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { UserAvatar } from "@/components/shared/user-avatar"
import { useSession } from "@/demo/hooks"
import { DEMO_PERSONAS } from "@/demo/seed"
import { useActions, useDemoStore } from "@/demo/store"
import { formatRelative } from "@/lib/format"
import { cn } from "@/lib/utils"

/**
 * Presenter controls, visible only in the demo build: switch between the
 * seeded accounts, read the emails that would have been sent, and reset data.
 */
export function DemoPanel() {
  const router = useRouter()
  const actions = useActions()
  const session = useSession()
  const users = useDemoStore((s) => s.users)
  const emails = useDemoStore((s) => s.emails)

  function switchTo(userId: string, home: string) {
    const user = actions.auth.signInAs(userId)
    toast.success(`Signed in as ${user.name}`)
    router.push(home)
  }

  return (
    <Sheet>
      <SheetTrigger
        className="fixed bottom-5 left-5 z-50 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-medium text-ivory shadow-lift ring-1 ring-white/10 transition-transform hover:-translate-y-0.5"
      >
        <SparklesIcon className="size-4 text-gold" aria-hidden="true" />
        Demo controls
      </SheetTrigger>
      <SheetContent side="left" className="w-[92%] gap-0 bg-ivory p-0 sm:max-w-md">
        <SheetHeader className="border-b px-6 py-5">
          <SheetTitle className="font-display text-2xl font-normal">Demo controls</SheetTitle>
          <SheetDescription>
            This preview runs entirely in your browser with sample data. Nothing is sent anywhere.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
          <section className="space-y-3">
            <h3 className="eyebrow">View as</h3>
            <ul className="space-y-2">
              {DEMO_PERSONAS.map((persona) => {
                const user = users.find((u) => u.id === persona.userId)
                if (!user) return null
                const home =
                  persona.userId === "u_admin"
                    ? "/admin"
                    : persona.userId === "u_daniel"
                      ? "/dashboard/investor"
                      : "/dashboard/business"
                const active = session?.id === user.id
                return (
                  <li key={persona.userId}>
                    <button
                      type="button"
                      onClick={() => switchTo(user.id, home)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl border bg-card p-3 text-left transition-colors hover:border-gold",
                        active && "border-gold ring-2 ring-gold/25"
                      )}
                    >
                      <UserAvatar name={user.name} src={user.avatar} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">{persona.label}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {user.name} · {persona.description}
                        </span>
                      </span>
                      {active && <span className="text-xs font-medium text-gold-deep">Current</span>}
                    </button>
                  </li>
                )
              })}
            </ul>
            {session && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  actions.auth.signOut()
                  router.push("/")
                }}
              >
                Sign out to browse as a visitor
              </Button>
            )}
          </section>

          <section className="space-y-3">
            <h3 className="eyebrow">Email outbox</h3>
            <p className="text-xs text-muted-foreground">
              Every notification also sends an email. In this demo they are collected here instead.
            </p>
            <ul className="divide-y rounded-xl border bg-card">
              {emails.slice(0, 8).map((email) => (
                <li key={email.id} className="flex gap-3 p-3">
                  <MailIcon className="mt-0.5 size-4 shrink-0 text-gold-deep" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{email.subject}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      To {email.to} · {formatRelative(email.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-3">
            <h3 className="eyebrow">Sample data</h3>
            <Button
              variant="outline"
              onClick={() => {
                actions.demo.reset()
                toast.success("Sample data restored")
              }}
            >
              <RotateCcwIcon /> Reset all demo data
            </Button>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  )
}
