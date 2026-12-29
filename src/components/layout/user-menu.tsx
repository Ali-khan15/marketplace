"use client"

import {
  BellIcon,
  BriefcaseBusinessIcon,
  LineChartIcon,
  LogOutIcon,
  MessageSquareIcon,
  PlusIcon,
  SettingsIcon,
  ShieldCheckIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { UserAvatar } from "@/components/shared/user-avatar"
import { useActions } from "@/demo/store"
import type { User } from "@/modules/users/types"
import { cn } from "@/lib/utils"

export function UserMenu({ user, tone }: { user: User; tone: "dark" | "light" }) {
  const router = useRouter()
  const actions = useActions()
  const go = (href: string) => router.push(href)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className={cn(
          "inline-flex items-center gap-2 rounded-full p-0.5 pr-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
          tone === "light" ? "text-white hover:bg-white/10" : "hover:bg-sand"
        )}
      >
        <UserAvatar name={user.name} src={user.avatar} size="sm" />
        <span className="hidden max-w-32 truncate lg:inline">{user.name.split(" ")[0]}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5 py-2">
            <span className="text-sm font-medium text-foreground">{user.name}</span>
            <span className="truncate font-normal">{user.email}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {user.roles.includes("business") && (
            <DropdownMenuItem onClick={() => go("/dashboard/business")}>
              <BriefcaseBusinessIcon /> Business dashboard
            </DropdownMenuItem>
          )}
          {user.roles.includes("investor") && (
            <DropdownMenuItem onClick={() => go("/dashboard/investor")}>
              <LineChartIcon /> Investor dashboard
            </DropdownMenuItem>
          )}
          {user.roles.includes("business") && (
            <DropdownMenuItem onClick={() => go("/listings/new")}>
              <PlusIcon /> Create a listing
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => go("/messages")}>
            <MessageSquareIcon /> Messages
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => go("/notifications")}>
            <BellIcon /> Notifications
          </DropdownMenuItem>
          {user.roles.includes("admin") && (
            <DropdownMenuItem onClick={() => go("/admin")}>
              <ShieldCheckIcon /> Admin console
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => go("/settings")}>
            <SettingsIcon /> Account settings
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              actions.auth.signOut()
              router.push("/")
            }}
          >
            <LogOutIcon /> Sign out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
