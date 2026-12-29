"use client"

import { BriefcaseBusinessIcon, CheckCircle2Icon, DownloadIcon, LineChartIcon, MailWarningIcon, Trash2Icon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { AppHeader, Panel } from "@/components/layout/app-page"
import { FormField } from "@/components/shared/form-field"
import { SimpleSelect } from "@/components/shared/simple-select"
import { UserAvatar } from "@/components/shared/user-avatar"
import { useSession } from "@/demo/hooks"
import { useActions } from "@/demo/store"
import { COUNTRIES } from "@/lib/countries"
import { SUPPORTED_DISPLAY_CURRENCIES } from "@/lib/fx"
import { formatDate } from "@/lib/format"
import { errorMessage } from "@/lib/utils"
import { ROLE_LABELS } from "../types"

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c.code, label: c.name }))
const CURRENCY_OPTIONS = SUPPORTED_DISPLAY_CURRENCIES.map((c) => ({ value: c, label: c }))

export function AccountSettings() {
  const user = useSession()!
  const actions = useActions()
  const router = useRouter()
  const [profile, setProfile] = useState({
    name: user.name,
    headline: user.headline ?? "",
    countryCode: user.countryCode,
    city: user.city ?? "",
    phone: user.phone ?? "",
    preferredCurrency: user.preferredCurrency,
  })
  const [confirmText, setConfirmText] = useState("")

  function saveProfile(event: React.FormEvent) {
    event.preventDefault()
    if (profile.phone && !/^\+[1-9][\d\s-]{6,18}$/.test(profile.phone.trim())) {
      toast.error("Use international format, starting with + and the country code.")
      return
    }
    actions.auth.updateProfile({ ...profile, name: profile.name.trim() })
    toast.success("Profile saved")
  }

  function toggleRole(role: "business" | "investor", enabled: boolean) {
    try {
      actions.auth.setRole(role, enabled)
      toast.success(enabled ? `${ROLE_LABELS[role]} tools turned on` : `${ROLE_LABELS[role]} tools turned off`)
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  function exportData() {
    const data = actions.auth.exportMyData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `publically-data-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Your data export has downloaded")
  }

  return (
    <>
      <AppHeader eyebrow="Account" title="Settings" description="Your profile, how you use Publically, and your data." />
      <div className="container-page grid gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-8">
          <Panel title="Profile">
            <form onSubmit={saveProfile} className="space-y-5 p-6">
              <div className="flex items-center gap-4">
                <UserAvatar name={user.name} src={user.avatar} size="lg" />
                <div>
                  <p className="font-medium text-ink">{user.email}</p>
                  <p className="flex items-center gap-1.5 text-sm">
                    {user.emailVerified ? (
                      <><CheckCircle2Icon className="size-4 text-success" aria-hidden="true" /> <span className="text-success">Email verified</span></>
                    ) : (
                      <><MailWarningIcon className="size-4 text-warning" aria-hidden="true" /> <span className="text-warning">Not verified yet</span></>
                    )}
                  </p>
                </div>
                {!user.emailVerified && (
                  <Button type="button" variant="outline" size="sm" className="ml-auto" onClick={() => router.push("/verify-email")}>
                    Verify now
                  </Button>
                )}
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField id="s-name" label="Full name">
                  <Input id="s-name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
                </FormField>
                <FormField id="s-headline" label="Headline" optional>
                  <Input id="s-headline" value={profile.headline} placeholder="e.g. Angel investor, food and logistics" onChange={(e) => setProfile({ ...profile, headline: e.target.value })} />
                </FormField>
                <FormField id="s-country" label="Country">
                  <SimpleSelect id="s-country" value={profile.countryCode} onValueChange={(countryCode) => setProfile({ ...profile, countryCode })} options={COUNTRY_OPTIONS} />
                </FormField>
                <FormField id="s-city" label="City" optional>
                  <Input id="s-city" value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} />
                </FormField>
                <FormField id="s-phone" label="Phone" optional hint="International format, e.g. +44 20 7946 0000. Never shown publicly.">
                  <Input id="s-phone" type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                </FormField>
                <FormField id="s-currency" label="Show conversions in">
                  <SimpleSelect id="s-currency" value={profile.preferredCurrency} onValueChange={(preferredCurrency) => setProfile({ ...profile, preferredCurrency })} options={CURRENCY_OPTIONS} />
                </FormField>
              </div>
              <div className="flex justify-end">
                <Button type="submit">Save profile</Button>
              </div>
            </form>
          </Panel>

          <Panel title="How you use Publically">
            <div className="divide-y divide-border">
              {(
                [
                  ["business", BriefcaseBusinessIcon, "List businesses", "Create listings, receive investor requests and use the business dashboard."],
                  ["investor", LineChartIcon, "Invest and partner", "Save businesses, contact owners and use the investor dashboard."],
                ] as const
              ).map(([role, Icon, title, body]) => (
                <label key={role} htmlFor={`role-${role}`} className="flex cursor-pointer items-center gap-4 px-6 py-5">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-gold-soft text-gold-deep">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="flex-1">
                    <span className="block font-medium text-ink">{title}</span>
                    <span className="block text-sm text-muted-foreground">{body}</span>
                  </span>
                  <Switch id={`role-${role}`} checked={user.roles.includes(role)} onCheckedChange={(checked) => toggleRole(role, checked)} />
                </label>
              ))}
            </div>
          </Panel>
        </div>

        <aside className="space-y-8">
          <Panel title="Your data">
            <div className="space-y-4 p-6 text-sm text-muted-foreground">
              <p>Download everything linked to your account: profile, listings, requests, messages and notifications.</p>
              <Button variant="outline" onClick={exportData} className="w-full">
                <DownloadIcon /> Export my data
              </Button>
              <p className="text-xs">Member since {formatDate(user.createdAt)}</p>
            </div>
          </Panel>
          <Panel title="Delete account">
            <div className="space-y-4 p-6 text-sm text-muted-foreground">
              <p>This removes your profile, listings and saved businesses. Messages already sent stay with the recipient.</p>
              <Dialog>
                <DialogTrigger render={<Button variant="destructive" className="w-full"><Trash2Icon /> Delete my account</Button>} />
                <DialogContent className="gap-5 p-7 sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="font-display text-2xl font-normal">Delete your account?</DialogTitle>
                    <DialogDescription>This can&rsquo;t be undone. Type DELETE to confirm.</DialogDescription>
                  </DialogHeader>
                  <Input aria-label="Type DELETE to confirm" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
                  <DialogFooter>
                    <Button
                      variant="destructive"
                      disabled={confirmText !== "DELETE"}
                      onClick={() => {
                        actions.auth.deleteMyAccount()
                        toast.success("Your account has been deleted")
                        router.push("/")
                      }}
                    >
                      Delete permanently
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </Panel>
        </aside>
      </div>
    </>
  )
}
