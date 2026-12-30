"use client"

import { BellIcon, MenuIcon, MessageSquareIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { Logo } from "@/components/brand/logo"
import { BrowserOnly } from "@/components/shared/browser-only"
import { buttonVariants } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { mainNav } from "@/config/site"
import { useSession, useUnreadMessageCount, useUnreadNotificationCount } from "@/demo/hooks"
import { cn } from "@/lib/utils"
import { UserMenu } from "./user-menu"

/** Routes whose first section is a dark full-bleed hero the header floats over. */
const OVERLAY_ROUTES = new Set(["/"])

function useScrolled(threshold = 24) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [threshold])
  return scrolled
}

/** Reading the URL suspends on dynamic routes, so the header renders a neutral frame until it resolves. */
export function SiteHeader() {
  return (
    <Suspense fallback={<HeaderFrame pathname="" />}>
      <HeaderWithPath />
    </Suspense>
  )
}

function HeaderWithPath() {
  return <HeaderFrame pathname={usePathname()} />
}

function HeaderFrame({ pathname }: { pathname: string }) {
  const scrolled = useScrolled()
  const overlay = OVERLAY_ROUTES.has(pathname) && !scrolled
  const tone = overlay ? "light" : "dark"

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,box-shadow] duration-300",
        overlay
          ? "border-b border-transparent bg-transparent"
          : "border-b border-border/80 bg-ivory/95 shadow-[0_1px_0_rgb(15_26_43/0.02)] backdrop-blur-xl"
      )}
    >
      <div className="container-page flex h-[72px] items-center gap-8">
        <Logo tone={tone} />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {mainNav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                  tone === "light" ? "text-white/80 hover:text-white" : "text-ink/70 hover:text-ink",
                  active && (tone === "light" ? "text-white" : "text-ink"),
                  active &&
                    "after:absolute after:inset-x-3.5 after:-bottom-[1px] after:h-px after:bg-gold after:content-['']"
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <BrowserOnly fallback={<div className="h-10 w-48" aria-hidden="true" />}>
            <SessionArea tone={tone} />
          </BrowserOnly>
          <MobileNav tone={tone} />
        </div>
      </div>
    </header>
  )
}

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-ink tabular-nums">
      {count > 9 ? "9+" : count}
    </span>
  )
}

function SessionArea({ tone }: { tone: "dark" | "light" }) {
  const user = useSession()
  const notifications = useUnreadNotificationCount()
  const messages = useUnreadMessageCount()
  const iconLink = cn(
    "relative hidden size-10 items-center justify-center rounded-full transition-colors sm:inline-flex",
    tone === "light" ? "text-white hover:bg-white/10" : "text-ink hover:bg-sand"
  )

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/sign-in"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex", tone === "light" && "text-white hover:bg-white/10 hover:text-white")}
        >
          Sign in
        </Link>
        <Link href="/listings/new" className={buttonVariants({ variant: tone === "light" ? "gold" : "default", size: "sm" })}>
          List your business
        </Link>
      </div>
    )
  }

  const dashboardHref = user.roles.includes("admin")
    ? "/admin"
    : user.roles.includes("business")
      ? "/dashboard/business"
      : "/dashboard/investor"

  return (
    <div className="flex items-center gap-1">
      <Link href="/messages" className={iconLink} aria-label={`Messages${messages ? `, ${messages} unread` : ""}`}>
        <MessageSquareIcon className="size-[18px]" />
        <CountBadge count={messages} />
      </Link>
      <Link href="/notifications" className={iconLink} aria-label={`Notifications${notifications ? `, ${notifications} unread` : ""}`}>
        <BellIcon className="size-[18px]" />
        <CountBadge count={notifications} />
      </Link>
      <Link
        href={dashboardHref}
        className={cn(
          buttonVariants({ variant: tone === "light" ? "outline-light" : "outline", size: "sm" }),
          "mx-1 hidden lg:inline-flex"
        )}
      >
        Dashboard
      </Link>
      <UserMenu user={user} tone={tone} />
    </div>
  )
}

function MobileNav({ tone }: { tone: "dark" | "light" }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Open menu"
        className={cn(
          "inline-flex size-10 items-center justify-center rounded-full md:hidden",
          tone === "light" ? "text-white hover:bg-white/10" : "text-ink hover:bg-sand"
        )}
      >
        <MenuIcon className="size-5" />
      </SheetTrigger>
      <SheetContent side="right" className="w-[86%] bg-ivory p-0 sm:max-w-sm">
        <SheetHeader className="border-b px-6 py-5">
          <SheetTitle className="font-display text-2xl font-normal">Menu</SheetTitle>
        </SheetHeader>
        <nav aria-label="Mobile" className="flex flex-col px-3 py-2">
          {[...mainNav, { href: "/messages", label: "Messages" }, { href: "/notifications", label: "Notifications" }, { href: "/settings", label: "Account" }].map(
            (item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={close}
                className="rounded-lg px-3 py-3.5 text-base font-medium text-ink hover:bg-sand"
              >
                {item.label}
              </Link>
            )
          )}
        </nav>
        <div className="mt-auto flex flex-col gap-2 border-t p-6">
          <Link href="/listings/new" onClick={close} className={buttonVariants({ variant: "default" })}>
            List your business
          </Link>
          <Link href="/discover" onClick={close} className={buttonVariants({ variant: "outline" })}>
            Explore opportunities
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  )
}
