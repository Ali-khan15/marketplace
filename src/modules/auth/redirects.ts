import type { User } from "@/modules/users/types"

/** Only allow same-site relative redirects, so ?next= can't send users to another domain. */
export function safeNext(value: string | null): string | null {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : null
}

/** Where each kind of account lands after signing in. */
export function homeFor(user: Pick<User, "roles">): string {
  if (user.roles.includes("admin")) return "/admin"
  if (user.roles.includes("business")) return "/dashboard/business"
  return "/dashboard/investor"
}
