"use client"

import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, PartyPopperIcon, SaveIcon, SendIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { useCategoryName, useListingById, useSession } from "@/demo/hooks"
import { useActions } from "@/demo/store"
import { countryName } from "@/lib/countries"
import { cn, errorMessage } from "@/lib/utils"
import { ListingCard } from "../components/listing-card"
import { OPPORTUNITY_LABELS, STAGE_LABELS } from "../labels"
import type { Listing } from "../types"
import { draftToInput, EMPTY_DRAFT, listingToDraft, STEPS, validateStep, type DraftErrors, type ListingDraft } from "./draft"
import { BusinessStep, FinancesStep, MediaStep, OpportunityStep } from "./steps"

export function ListingWizard({ listingId }: { listingId?: string }) {
  const existing = useListingById(listingId ?? "")
  const session = useSession()!
  const router = useRouter()
  const actions = useActions()
  const [savedId, setSavedId] = useState<string | undefined>(listingId)
  const [draft, setDraft] = useState<ListingDraft>(() => (existing ? listingToDraft(existing) : EMPTY_DRAFT))
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<DraftErrors>({})
  const [agreed, setAgreed] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  if (listingId && (!existing || existing.ownerId !== session.id)) {
    return <p className="container-page pt-36 pb-24 text-muted-foreground">This listing doesn&rsquo;t exist or isn&rsquo;t yours.</p>
  }

  const update = (patch: Partial<ListingDraft>) => {
    setDraft((d) => ({ ...d, ...patch }))
    setErrors((e) => {
      const next = { ...e }
      for (const key of Object.keys(patch)) delete next[key]
      return next
    })
  }

  const current = STEPS[step]!
  const isReview = current.key === "review"

  function goTo(target: number) {
    if (target > step) {
      // Validate every step being skipped over, so nobody reaches review with gaps.
      for (let i = step; i < target; i++) {
        const found = validateStep(STEPS[i]!.key, draft)
        if (Object.keys(found).length) {
          setStep(i)
          setErrors(found)
          toast.error("A few details need attention before you continue.")
          window.scrollTo({ top: 0, behavior: "smooth" })
          return
        }
      }
    }
    setErrors({})
    setStep(target)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  function save(): string | undefined {
    try {
      const id = actions.listings.saveDraft(draftToInput(draft), savedId)
      setSavedId(id)
      return id
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  function saveDraft() {
    if (draft.businessName.trim().length < 2) {
      setStep(0)
      setErrors({ businessName: "Add the business name before saving a draft." })
      return
    }
    if (save()) toast.success("Draft saved", { description: "Find it any time in your business dashboard." })
  }

  function submit() {
    if (!agreed) {
      toast.error("Please confirm the information is accurate.")
      return
    }
    const id = save()
    if (!id) return
    try {
      actions.listings.submitForReview(id)
      setSubmitted(true)
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  if (submitted) {
    return (
      <div className="container-page flex justify-center pt-36 pb-24">
        <div className="max-w-xl space-y-6 text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-gold text-ink shadow-lift">
            <PartyPopperIcon className="size-7" aria-hidden="true" />
          </span>
          <h1 className="font-display text-5xl text-ink">Sent for approval</h1>
          <p className="text-lg leading-relaxed text-muted-foreground">
            A member of our team reviews every listing, usually within one working day. We&rsquo;ll email you when{" "}
            <strong className="font-medium text-ink">{draft.businessName}</strong> is live, or if something needs changing.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/dashboard/business" className={buttonVariants({ size: "lg" })}>Go to your dashboard</Link>
            <button type="button" className={buttonVariants({ size: "lg", variant: "outline" })} onClick={() => router.push("/discover")}>
              Browse the marketplace
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="pb-24">
      <section className="border-b border-border bg-sand/50 pt-28 pb-8 sm:pt-32">
        <div className="container-page space-y-8">
          <div className="space-y-2">
            <p className="eyebrow">{existing ? "Edit listing" : "Create a listing"}</p>
            <h1 className="font-display text-4xl text-ink sm:text-5xl">{existing ? existing.businessName : "List your business"}</h1>
            {existing?.status === "published" && (
              <p className="text-sm text-warning">Saving changes to a live listing sends it back for a quick review.</p>
            )}
          </div>
          <Stepper step={step} onSelect={goTo} />
        </div>
      </section>

      <div className="container-page grid gap-12 pt-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-10">
          {current.key === "business" && <BusinessStep draft={draft} errors={errors} update={update} />}
          {current.key === "opportunity" && <OpportunityStep draft={draft} errors={errors} update={update} />}
          {current.key === "finances" && <FinancesStep draft={draft} errors={errors} update={update} />}
          {current.key === "media" && <MediaStep draft={draft} errors={errors} update={update} />}
          {isReview && <ReviewStep draft={draft} agreed={agreed} setAgreed={setAgreed} />}

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="ghost" onClick={() => goTo(step - 1)} disabled={step === 0}>
              <ArrowLeftIcon /> Back
            </Button>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button variant="outline" onClick={saveDraft}>
                <SaveIcon /> Save draft
              </Button>
              {isReview ? (
                <Button size="lg" onClick={submit}>
                  <SendIcon /> Submit for approval
                </Button>
              ) : (
                <Button size="lg" onClick={() => goTo(step + 1)}>
                  Continue <ArrowRightIcon />
                </Button>
              )}
            </div>
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-28 space-y-3">
            <p className="eyebrow">Live preview</p>
            <PreviewCard draft={draft} ownerId={session.id} />
            <p className="text-xs text-muted-foreground">This is how investors will see your card.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

function Stepper({ step, onSelect }: { step: number; onSelect: (index: number) => void }) {
  return (
    <ol className="grid grid-cols-5 gap-2">
      {STEPS.map((s, index) => {
        const done = index < step
        const active = index === step
        return (
          <li key={s.key}>
            <button
              type="button"
              onClick={() => onSelect(index)}
              aria-current={active ? "step" : undefined}
              className="group flex w-full flex-col gap-3 text-left"
            >
              <span className={cn("h-1 rounded-full transition-colors", done || active ? "bg-gold" : "bg-border")} />
              <span className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                    active ? "bg-ink text-ivory" : done ? "bg-gold text-ink" : "bg-card text-muted-foreground ring-1 ring-border"
                  )}
                >
                  {done ? <CheckIcon className="size-3.5" /> : index + 1}
                </span>
                <span className="hidden min-w-0 md:block">
                  <span className={cn("block truncate text-sm font-medium", active ? "text-ink" : "text-muted-foreground")}>{s.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{s.description}</span>
                </span>
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}

function usePreviewListing(draft: ListingDraft, ownerId: string): Listing {
  return useMemo(() => {
    const input = draftToInput(draft)
    return {
      ...input,
      businessName: input.businessName || "Your business name",
      summary: input.summary || "A one-line summary of the opportunity appears here.",
      city: input.city || "City",
      countryCode: input.countryCode || "ZZ",
      opportunityTypes: input.opportunityTypes.length ? input.opportunityTypes : ["business_expansion"],
      id: "preview",
      slug: "preview",
      ownerId,
      status: "draft",
      socialLinks: [],
      isFeatured: false,
      stats: { views: 0, saves: 0, viewsByDay: [] },
      createdAt: new Date(0).toISOString(),
      updatedAt: new Date(0).toISOString(),
    }
  }, [draft, ownerId])
}

function PreviewCard({ draft, ownerId }: { draft: ListingDraft; ownerId: string }) {
  const listing = usePreviewListing(draft, ownerId)
  return (
    <div className="pointer-events-none" aria-hidden="true">
      <ListingCard listing={listing} />
    </div>
  )
}

function ReviewStep({ draft, agreed, setAgreed }: { draft: ListingDraft; agreed: boolean; setAgreed: (v: boolean) => void }) {
  const category = useCategoryName(draft.categoryId)
  const preview = usePreviewListing(draft, "")
  const rows: [string, string][] = [
    ["Industry", category],
    ["Location", `${draft.city}, ${countryName(draft.countryCode)}`],
    ["Stage", draft.stage ? STAGE_LABELS[draft.stage] : "—"],
    ["Looking for", draft.opportunityTypes.map((t) => OPPORTUNITY_LABELS[t]).join(", ")],
    ["Funding needed", `${draft.currency} ${draft.required}`],
    ["Photos", `${draft.photos.length}`],
    ["Video pitch", draft.video ? "Added" : "None"],
    ["Documents", `${draft.documents.length}`],
  ]
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="font-display text-4xl text-ink">Ready to publish</h2>
        <p className="text-muted-foreground">
          Check the details, then send it to our team. A person reviews every listing before it goes live. You can edit,
          pause or remove it later.
        </p>
      </div>
      <div className="lg:hidden">
        <div className="pointer-events-none max-w-sm" aria-hidden="true">
          <ListingCard listing={preview} />
        </div>
      </div>
      <dl className="divide-y divide-border rounded-2xl border border-border bg-card">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6 px-5 py-3.5 text-sm">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-medium text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <label htmlFor="agree" className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-card p-5 text-sm leading-relaxed text-ink/85">
        <Checkbox id="agree" checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} className="mt-0.5" />
        <span>
          The information is accurate and I am responsible for it. I understand Publically does not handle investment money
          and that I must not promise or guarantee returns.
        </span>
      </label>
    </div>
  )
}
