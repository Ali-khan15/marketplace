"use client"

import { ArrowRightIcon, BriefcaseBusinessIcon, CheckIcon, LineChartIcon } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { FormField } from "@/components/shared/form-field"
import { SimpleSelect } from "@/components/shared/simple-select"
import { useActions } from "@/demo/store"
import { COUNTRIES } from "@/lib/countries"
import { cn, errorMessage } from "@/lib/utils"
import type { Role } from "@/modules/users/types"
import { safeNext } from "../redirects"

type Errors = Partial<Record<"name" | "email" | "password" | "country" | "roles" | "terms" | "form", string>>

const ROLE_OPTIONS = [
  { role: "business" as const, icon: BriefcaseBusinessIcon, title: "List a business", body: "Raise money, find partners, franchise or sell." },
  { role: "investor" as const, icon: LineChartIcon, title: "Find opportunities", body: "Browse, save and contact owners for free." },
]

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c.code, label: c.name }))

function passwordStrength(password: string): { score: number; label: string } {
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score++
  return { score, label: ["Too short", "Weak", "Fair", "Good", "Strong"][score]! }
}

export function SignUpForm() {
  const router = useRouter()
  const next = safeNext(useSearchParams().get("next"))
  const actions = useActions()
  const [roles, setRoles] = useState<Role[]>(["investor"])
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [country, setCountry] = useState("")
  const [terms, setTerms] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const strength = passwordStrength(password)

  function toggleRole(role: Role) {
    setRoles((current) => (current.includes(role) ? current.filter((r) => r !== role) : [...current, role]))
  }

  function validate(): Errors {
    const found: Errors = {}
    if (roles.length === 0) found.roles = "Choose at least one."
    if (name.trim().length < 2) found.name = "Enter your full name."
    if (!/^\S+@\S+\.\S+$/.test(email)) found.email = "Enter a valid email address."
    if (password.length < 8) found.password = "Use at least 8 characters."
    if (!country) found.country = "Choose your country."
    if (!terms) found.terms = "Please accept the terms to continue."
    return found
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return
    try {
      actions.auth.signUp({ name, email, password, countryCode: country, roles })
      router.push(`/verify-email${next ? `?next=${encodeURIComponent(next)}` : ""}`)
    } catch (err) {
      setErrors({ form: errorMessage(err) })
    }
  }

  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <h1 className="font-display text-5xl text-ink">Create your account</h1>
        <p className="text-muted-foreground">
          One account for both sides. Already a member?{" "}
          <Link href="/sign-in" className="font-medium text-gold-deep underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      </div>

      <form onSubmit={submit} className="space-y-6" noValidate>
        <fieldset className="space-y-3">
          <legend className="mb-3 text-sm font-medium text-ink">I want to</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {ROLE_OPTIONS.map(({ role, icon: Icon, title, body }) => {
              const checked = roles.includes(role)
              return (
                <label
                  key={role}
                  className={cn(
                    "relative flex cursor-pointer flex-col gap-3 rounded-xl border bg-card p-4 transition-colors",
                    checked ? "border-gold ring-2 ring-gold/25" : "border-border hover:border-ink/30"
                  )}
                >
                  <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggleRole(role)} />
                  <span className="flex items-center justify-between">
                    <Icon className="size-5 text-gold-deep" aria-hidden="true" />
                    <span
                      aria-hidden="true"
                      className={cn("flex size-5 items-center justify-center rounded-full border", checked ? "border-ink bg-ink text-ivory" : "border-input")}
                    >
                      {checked && <CheckIcon className="size-3" />}
                    </span>
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{title}</span>
                    <span className="block text-xs leading-relaxed text-muted-foreground">{body}</span>
                  </span>
                </label>
              )
            })}
          </div>
          {errors.roles && <p role="alert" className="text-xs text-destructive">{errors.roles}</p>}
          <p className="text-xs text-muted-foreground">Choose both if you want to list and invest. You can change this later.</p>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="name" label="Full name" error={errors.name}>
            <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} />
          </FormField>
          <FormField id="country" label="Country" error={errors.country}>
            <SimpleSelect id="country" value={country} onValueChange={setCountry} options={COUNTRY_OPTIONS} placeholder="Choose a country" aria-invalid={!!errors.country} />
          </FormField>
        </div>
        <FormField id="email" label="Email" error={errors.email} hint="We'll send a link to confirm it.">
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
        </FormField>
        <FormField id="password" label="Password" error={errors.password}>
          <Input id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errors.password} />
          {password && (
            <div className="flex items-center gap-3 pt-1" aria-live="polite">
              <div className="flex flex-1 gap-1">
                {[1, 2, 3, 4].map((step) => (
                  <span key={step} className={cn("h-1 flex-1 rounded-full", strength.score >= step ? (strength.score >= 3 ? "bg-success" : "bg-gold") : "bg-muted")} />
                ))}
              </div>
              <span className="w-16 text-right text-xs text-muted-foreground">{strength.label}</span>
            </div>
          )}
        </FormField>
        <div className="space-y-1.5">
          <label htmlFor="terms" className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink/80">
            <Checkbox id="terms" checked={terms} onCheckedChange={(c) => setTerms(c === true)} className="mt-0.5" />
            <span>
              I agree to the{" "}
              <Link href="/legal/terms" className="text-gold-deep underline underline-offset-4">terms of service</Link> and{" "}
              <Link href="/legal/privacy" className="text-gold-deep underline underline-offset-4">privacy policy</Link>, and understand that
              Publically does not handle investment money.
            </span>
          </label>
          {errors.terms && <p role="alert" className="pl-7 text-xs text-destructive">{errors.terms}</p>}
        </div>
        {errors.form && <p role="alert" className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-destructive">{errors.form}</p>}
        <Button type="submit" size="lg" className="w-full">
          Create account <ArrowRightIcon />
        </Button>
      </form>
    </div>
  )
}
