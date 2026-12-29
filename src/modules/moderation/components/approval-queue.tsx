"use client"

import { CheckIcon, ClipboardCheckIcon, EyeIcon, XIcon } from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { useShallow } from "zustand/react/shallow"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { BusinessLogo } from "@/components/shared/business-logo"
import { EmptyState } from "@/components/shared/empty-state"
import { MoneyText } from "@/components/shared/money-text"
import { useActions, useDemoStore } from "@/demo/store"
import { countryName } from "@/lib/countries"
import { formatRelative } from "@/lib/format"
import { errorMessage } from "@/lib/utils"
import { OPPORTUNITY_LABELS } from "@/modules/listings/labels"
import type { Listing } from "@/modules/listings/types"

const REJECTION_PRESETS = [
  "Please add at least one clear photograph of the business.",
  "The listing promises returns, which isn't allowed. Remove any guarantee.",
  "The description is too short for investors to understand the business.",
  "The financial figures look inconsistent. Please check revenue and profit.",
]

/** Automated checks shown to moderators. The real service runs these server-side on submit. */
function checks(listing: Listing) {
  const text = `${listing.summary} ${listing.description}`.toLowerCase()
  return [
    { label: "Has photographs", ok: listing.photos.length > 0 },
    { label: "Description over 80 characters", ok: listing.description.length >= 80 },
    { label: "No guaranteed-return language", ok: !/guarantee|risk[- ]free|100% safe/.test(text) },
    { label: "No direct payment requests", ok: !/send (funds|money)|wire|bank transfer/.test(text) },
  ]
}

export function ApprovalQueue() {
  const actions = useActions()
  const [listings, users] = useDemoStore(useShallow((s) => [s.listings, s.users] as const))
  const pending = useMemo(
    () => listings.filter((l) => l.status === "pending").sort((a, b) => (a.submittedAt ?? "").localeCompare(b.submittedAt ?? "")),
    [listings]
  )
  const [rejecting, setRejecting] = useState<Listing | null>(null)
  const [reason, setReason] = useState("")

  if (pending.length === 0) {
    return <EmptyState icon={ClipboardCheckIcon} title="The queue is clear" description="New submissions will appear here for review." />
  }

  return (
    <>
      <ul className="space-y-4">
        {pending.map((listing) => {
          const owner = users.find((u) => u.id === listing.ownerId)
          return (
            <li key={listing.id} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <div className="flex flex-col gap-6 lg:flex-row">
                <div className="min-w-0 flex-1 space-y-4">
                  <div className="flex items-start gap-4">
                    <BusinessLogo logo={listing.logo} name={listing.businessName} />
                    <div className="min-w-0 space-y-1">
                      <p className="text-lg font-semibold text-ink">{listing.businessName}</p>
                      <p className="text-sm text-muted-foreground">
                        {listing.city}, {countryName(listing.countryCode)} · {listing.opportunityTypes.map((t) => OPPORTUNITY_LABELS[t]).join(", ")}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        By {owner?.name} · submitted {listing.submittedAt ? formatRelative(listing.submittedAt) : "recently"}
                      </p>
                    </div>
                    <div className="ml-auto text-right">
                      <MoneyText value={listing.funding.required} showApprox className="font-semibold" />
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-ink/80">{listing.summary}</p>
                  <ul className="flex flex-wrap gap-2">
                    {checks(listing).map((check) => (
                      <li
                        key={check.label}
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${check.ok ? "bg-success-soft text-success" : "bg-danger-soft text-destructive"}`}
                      >
                        {check.ok ? <CheckIcon className="size-3" /> : <XIcon className="size-3" />} {check.label}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex shrink-0 flex-row gap-2 lg:w-44 lg:flex-col">
                  <Link href={`/businesses/${listing.slug}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                    <EyeIcon /> Preview
                  </Link>
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() => {
                      try {
                        actions.admin.approveListing(listing.id)
                        toast.success(`${listing.businessName} is now live`, { description: "The owner has been emailed." })
                      } catch (error) {
                        toast.error(errorMessage(error))
                      }
                    }}
                  >
                    <CheckIcon /> Approve
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => { setRejecting(listing); setReason("") }}>
                    <XIcon /> Reject
                  </Button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <Dialog open={!!rejecting} onOpenChange={(open) => !open && setRejecting(null)}>
        <DialogContent className="gap-5 p-7 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-normal">Reject {rejecting?.businessName}</DialogTitle>
            <DialogDescription>The owner sees this reason and can fix the listing and resubmit.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-wrap gap-2">
            {REJECTION_PRESETS.map((preset) => (
              <button key={preset} type="button" onClick={() => setReason(preset)} className="rounded-full border border-border bg-card px-3 py-1.5 text-left text-xs hover:border-gold">
                {preset}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <Label htmlFor="reject-reason">Reason</Label>
            <Textarea id="reject-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>
          <DialogFooter>
            <Button
              variant="destructive"
              onClick={() => {
                if (!rejecting) return
                try {
                  actions.admin.rejectListing(rejecting.id, reason)
                  toast.success("Listing rejected. The owner has been emailed the reason.")
                  setRejecting(null)
                } catch (error) {
                  toast.error(errorMessage(error))
                }
              }}
            >
              Reject listing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
