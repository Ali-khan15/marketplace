import type { IsoDateTime } from "@/lib/format"

/** One account can hold several roles: the same person can list and invest. */
export const ROLES = ["business", "investor", "admin"] as const
export type Role = (typeof ROLES)[number]

export interface User {
  id: string
  name: string
  email: string
  /** Demo only. The real backend stores a salted hash and never sends it to the browser. */
  demoPassword: string
  countryCode: string
  city?: string
  phone?: string
  timeZone: string
  preferredCurrency: string
  headline?: string
  avatar?: string
  roles: Role[]
  status: "active" | "suspended"
  emailVerified: boolean
  createdAt: IsoDateTime
}

export const ROLE_LABELS: Record<Role, string> = {
  business: "Business owner",
  investor: "Investor",
  admin: "Administrator",
}
