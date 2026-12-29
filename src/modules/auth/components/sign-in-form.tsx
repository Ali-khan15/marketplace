"use client"

import { ArrowRightIcon, EyeIcon, EyeOffIcon } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormField } from "@/components/shared/form-field"
import { UserAvatar } from "@/components/shared/user-avatar"
import { DEMO_PASSWORD, DEMO_PERSONAS } from "@/demo/seed"
import { useActions, useDemoStore } from "@/demo/store"
import type { User } from "@/modules/users/types"
import { homeFor, safeNext } from "../redirects"
import { errorMessage } from "@/lib/utils"

export function SignInForm() {
  const router = useRouter()
  const params = useSearchParams()
  const next = safeNext(params.get("next"))
  const actions = useActions()
  const users = useDemoStore((s) => s.users)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string>()

  function complete(user: User) {
    toast.success(`Welcome back, ${user.name.split(" ")[0]}`)
    router.push(next ?? homeFor(user))
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    setError(undefined)
    try {
      complete(actions.auth.signIn(email, password))
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <h1 className="font-display text-5xl text-ink">Welcome back</h1>
        <p className="text-muted-foreground">
          New to Publically?{" "}
          <Link href={`/sign-up${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-medium text-gold-deep underline-offset-4 hover:underline">
            Create a free account
          </Link>
        </p>
      </div>

      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormField id="email" label="Email">
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </FormField>
        <FormField id="password" label="Password" error={error}>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? "password-error" : undefined}
              className="pr-12"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-ink"
            >
              {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
            </button>
          </div>
        </FormField>
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm text-muted-foreground underline-offset-4 hover:text-ink hover:underline">
            Forgot your password?
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full">
          Sign in <ArrowRightIcon />
        </Button>
      </form>

      <section aria-labelledby="demo-accounts" className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-px flex-1 bg-border" />
          <h2 id="demo-accounts" className="eyebrow">
            Demo accounts
          </h2>
          <div className="h-px flex-1 bg-border" />
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {DEMO_PERSONAS.map((persona) => {
            const user = users.find((u) => u.id === persona.userId)
            if (!user) return null
            return (
              <button
                key={persona.userId}
                type="button"
                data-persona={persona.userId}
                onClick={() => complete(actions.auth.signInAs(user.id))}
                className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 text-left transition-colors hover:border-gold hover:bg-gold-soft/40"
              >
                <UserAvatar name={user.name} src={user.avatar} size="sm" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-ink">{persona.label}</span>
                  <span className="block truncate text-xs text-muted-foreground">{user.name}</span>
                </span>
              </button>
            )
          })}
        </div>
        <p className="text-center text-xs text-muted-foreground">
          Or sign in with any demo email and the password <code className="rounded bg-muted px-1.5 py-0.5">{DEMO_PASSWORD}</code>
        </p>
      </section>
    </div>
  )
}
