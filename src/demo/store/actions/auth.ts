import { createId } from "@/lib/format"
import type { Role, User } from "@/modules/users/types"
import { DemoError } from "../../types"
import { notify, nowIso, requireUser, type GetState, type SetState } from "../context"

export interface SignUpInput {
  name: string
  email: string
  password: string
  countryCode: string
  roles: Role[]
}

export function createAuthActions(set: SetState, get: GetState) {
  return {
    signIn(email: string, password: string): User {
      const user = get().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
      // Same message for unknown email and wrong password, so accounts can't be enumerated.
      if (!user || user.demoPassword !== password) throw new DemoError("Email or password is incorrect.")
      if (user.status === "suspended") throw new DemoError("This account is suspended. Contact support.", "forbidden")
      set({ sessionUserId: user.id })
      return user
    },

    /** Presenter shortcut: jump straight into a seeded account. */
    signInAs(userId: string): User {
      const user = get().users.find((u) => u.id === userId)
      if (!user) throw new DemoError("Account not found.", "not_found")
      set({ sessionUserId: user.id })
      return user
    },

    signUp(input: SignUpInput): User {
      const state = get()
      const email = input.email.trim().toLowerCase()
      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        throw new DemoError("An account with this email already exists. Try signing in.")
      }
      if (input.roles.length === 0) throw new DemoError("Choose at least one way to use Publically.")
      const user: User = {
        id: createId("u"),
        name: input.name.trim(),
        email,
        demoPassword: input.password,
        countryCode: input.countryCode,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        preferredCurrency: "USD",
        roles: input.roles,
        status: "active",
        emailVerified: false,
        createdAt: nowIso(),
      }
      const withUser = { ...state, users: [...state.users, user], sessionUserId: user.id }
      set({
        users: withUser.users,
        sessionUserId: user.id,
        ...notify(withUser, {
          userId: user.id,
          type: "welcome",
          title: "Welcome to Publically",
          body: "Confirm your email address to start contacting businesses and publishing listings.",
          href: "/settings",
        }),
      })
      return user
    },

    verifyEmail() {
      const user = requireUser(get())
      set((s) => ({ users: s.users.map((u) => (u.id === user.id ? { ...u, emailVerified: true } : u)) }))
    },

    signOut() {
      set({ sessionUserId: null })
    },

    updateProfile(patch: Partial<Pick<User, "name" | "countryCode" | "city" | "phone" | "headline" | "preferredCurrency">>) {
      const user = requireUser(get())
      set((s) => ({ users: s.users.map((u) => (u.id === user.id ? { ...u, ...patch } : u)) }))
    },

    /** Adds or removes the business / investor side of an account. Admin is never self-assigned. */
    setRole(role: Exclude<Role, "admin">, enabled: boolean) {
      const user = requireUser(get())
      const roles = enabled ? Array.from(new Set([...user.roles, role])) : user.roles.filter((r) => r !== role)
      if (roles.length === 0) throw new DemoError("Keep at least one role on your account.")
      set((s) => ({ users: s.users.map((u) => (u.id === user.id ? { ...u, roles } : u)) }))
    },

    /** GDPR-style export of everything that belongs to the signed-in user. */
    exportMyData() {
      const state = get()
      const user = requireUser(state)
      const { demoPassword: _omit, ...profile } = user
      return {
        exportedAt: nowIso(),
        profile,
        listings: state.listings.filter((l) => l.ownerId === user.id),
        saved: state.saved.filter((s) => s.userId === user.id),
        requests: state.requests.filter((r) => r.investorId === user.id || r.ownerId === user.id),
        messages: state.messages.filter((m) => m.senderId === user.id),
        notifications: state.notifications.filter((n) => n.userId === user.id),
      }
    },

    deleteMyAccount() {
      const user = requireUser(get())
      set((s) => ({
        sessionUserId: null,
        users: s.users.filter((u) => u.id !== user.id),
        listings: s.listings.filter((l) => l.ownerId !== user.id),
        saved: s.saved.filter((x) => x.userId !== user.id),
        views: s.views.filter((x) => x.userId !== user.id),
        notifications: s.notifications.filter((n) => n.userId !== user.id),
      }))
    },
  }
}
