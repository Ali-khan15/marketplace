"use client"

import { CheckIcon, FileTextIcon, ImagePlusIcon, PlusIcon, SparklesIcon, Trash2Icon, UploadIcon, VideoIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useMemo, useRef } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { FormField } from "@/components/shared/form-field"
import { SimpleSelect } from "@/components/shared/simple-select"
import { formatBytes, uploadLimits } from "@/config/uploads"
import { useCategories } from "@/demo/hooks"
import { COUNTRIES } from "@/lib/countries"
import { ALL_CURRENCIES, currencyName } from "@/lib/currencies"
import { approximately } from "@/lib/fx"
import { resizeImage, videoDuration } from "@/lib/media"
import { formatMoney, money } from "@/lib/money"
import { cn, errorMessage } from "@/lib/utils"
import { OPPORTUNITY_DESCRIPTIONS, OPPORTUNITY_LABELS, STAGE_LABELS, VISIBILITY_LABELS } from "../labels"
import { BUSINESS_STAGES, DOCUMENT_VISIBILITIES, OPPORTUNITY_TYPES, type DocumentVisibility } from "../types"
import { LOGO_TONES, newDocument, parseAmount, type DraftErrors, type ListingDraft } from "./draft"

export interface StepProps {
  draft: ListingDraft
  errors: DraftErrors
  update: (patch: Partial<ListingDraft>) => void
}

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c.code, label: c.name }))
const CURRENCY_OPTIONS = ALL_CURRENCIES.map((code) => ({ value: code, label: `${code} · ${currencyName(code)}` }))

function StepTitle({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-2">
      <h2 className="font-display text-4xl text-ink">{title}</h2>
      <p className="text-muted-foreground">{description}</p>
    </div>
  )
}

export function BusinessStep({ draft, errors, update }: StepProps) {
  const categories = useCategories()
  return (
    <div className="space-y-8">
      <StepTitle title="Tell us about the business" description="This is what investors read first. Plain, specific language works best." />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="businessName" label="Business name" error={errors.businessName} className="sm:col-span-2">
          <Input id="businessName" value={draft.businessName} onChange={(e) => update({ businessName: e.target.value })} aria-invalid={!!errors.businessName} />
        </FormField>
        <FormField id="categoryId" label="Industry" error={errors.categoryId}>
          <SimpleSelect
            id="categoryId"
            value={draft.categoryId}
            onValueChange={(categoryId) => update({ categoryId })}
            options={categories.filter((c) => c.isActive).map((c) => ({ value: c.id, label: c.name }))}
            placeholder="Choose an industry"
            aria-invalid={!!errors.categoryId}
          />
        </FormField>
        <FormField id="stage" label="Business stage" error={errors.stage}>
          <SimpleSelect
            id="stage"
            value={draft.stage}
            onValueChange={(stage) => update({ stage: stage as ListingDraft["stage"] })}
            options={BUSINESS_STAGES.map((s) => ({ value: s, label: STAGE_LABELS[s] }))}
            placeholder="Choose a stage"
            aria-invalid={!!errors.stage}
          />
        </FormField>
        <FormField id="countryCode" label="Country" error={errors.countryCode}>
          <SimpleSelect id="countryCode" value={draft.countryCode} onValueChange={(countryCode) => update({ countryCode })} options={COUNTRY_OPTIONS} placeholder="Choose a country" aria-invalid={!!errors.countryCode} />
        </FormField>
        <FormField id="city" label="City" error={errors.city}>
          <Input id="city" value={draft.city} onChange={(e) => update({ city: e.target.value })} aria-invalid={!!errors.city} />
        </FormField>
        <FormField id="website" label="Website" optional error={errors.website} className="sm:col-span-2">
          <Input id="website" type="url" placeholder="https://" value={draft.website} onChange={(e) => update({ website: e.target.value })} aria-invalid={!!errors.website} />
        </FormField>
        <FormField id="summary" label="One-line summary" error={errors.summary} hint={`Shown on listing cards. ${draft.summary.length}/180`} className="sm:col-span-2">
          <Input id="summary" maxLength={180} value={draft.summary} onChange={(e) => update({ summary: e.target.value })} aria-invalid={!!errors.summary} />
        </FormField>
        <FormField id="description" label="Describe the business" error={errors.description} hint="What you do, who buys it, what makes it work." className="sm:col-span-2">
          <Textarea id="description" rows={7} value={draft.description} onChange={(e) => update({ description: e.target.value })} aria-invalid={!!errors.description} />
        </FormField>
      </div>
      <div className="flex items-start gap-4 rounded-2xl border border-dashed border-gold/50 bg-gold-soft/40 p-5">
        <SparklesIcon className="mt-0.5 size-5 shrink-0 text-gold-deep" aria-hidden="true" />
        <div className="space-y-1">
          <p className="text-sm font-medium text-ink">Improve with AI</p>
          <p className="text-sm text-muted-foreground">
            The AI Business Assistant can rewrite this into a professional profile you can edit. <Link href="/ai/assistant" className="text-gold-deep underline underline-offset-4">Preview it</Link>
          </p>
        </div>
      </div>
      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm font-medium text-ink">Logo colour</legend>
        <div className="flex flex-wrap gap-2">
          {LOGO_TONES.map((tone) => (
            <button
              key={tone}
              type="button"
              aria-label={`Use colour ${tone}`}
              aria-pressed={draft.logoTone === tone}
              onClick={() => update({ logoTone: tone })}
              className={cn("flex size-10 items-center justify-center rounded-xl text-white ring-offset-2 transition", draft.logoTone === tone && "ring-2 ring-gold")}
              style={{ background: tone }}
            >
              {draft.logoTone === tone && <CheckIcon className="size-4" />}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">We create a monogram from your business name. You can upload your own logo once approved.</p>
      </fieldset>
    </div>
  )
}

export function OpportunityStep({ draft, errors, update }: StepProps) {
  const toggle = (type: (typeof OPPORTUNITY_TYPES)[number]) =>
    update({
      opportunityTypes: draft.opportunityTypes.includes(type)
        ? draft.opportunityTypes.filter((t) => t !== type)
        : [...draft.opportunityTypes, type],
    })
  return (
    <div className="space-y-8">
      <StepTitle title="What are you looking for?" description="Choose everything that applies. The first one is shown on your card." />
      <fieldset>
        <legend className="sr-only">Opportunity types</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {OPPORTUNITY_TYPES.map((type) => {
            const checked = draft.opportunityTypes.includes(type)
            const order = draft.opportunityTypes.indexOf(type)
            return (
              <label
                key={type}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-xl border bg-card p-4 transition-colors",
                  checked ? "border-gold bg-gold-soft/30 ring-2 ring-gold/20" : "border-border hover:border-ink/30"
                )}
              >
                <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggle(type)} />
                <span aria-hidden="true" className={cn("mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold", checked ? "border-ink bg-ink text-ivory" : "border-input")}>
                  {checked ? order + 1 : ""}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">{OPPORTUNITY_LABELS[type]}</span>
                  <span className="block text-xs leading-relaxed text-muted-foreground">{OPPORTUNITY_DESCRIPTIONS[type]}</span>
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>
      {errors.opportunityTypes && <p role="alert" className="text-sm text-destructive">{errors.opportunityTypes}</p>}
    </div>
  )
}

function AmountInput({ id, value, onChange, currency, invalid }: { id: string; value: string; onChange: (v: string) => void; currency: string; invalid?: boolean }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-medium text-muted-foreground">{currency || "—"}</span>
      <Input id={id} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} className="pl-14 tabular-nums" aria-invalid={invalid} />
    </div>
  )
}

export function FinancesStep({ draft, errors, update }: StepProps) {
  const required = parseAmount(draft.required)
  const approx = useMemo(
    () => (draft.currency && required > 0 ? approximately(money(required, draft.currency)) : null),
    [draft.currency, required]
  )
  const total = draft.allocations.reduce((sum, a) => sum + (Number(a.percent) || 0), 0)
  const amountField = (key: "required" | "minimum" | "maximum" | "valuation" | "revenue" | "netProfit", label: string, opts: { optional?: boolean; hint?: string } = {}) => (
    <FormField id={key} label={label} optional={opts.optional} hint={opts.hint} error={errors[key]}>
      <AmountInput id={key} value={draft[key]} currency={draft.currency} onChange={(v) => update({ [key]: v })} invalid={!!errors[key]} />
    </FormField>
  )

  return (
    <div className="space-y-8">
      <StepTitle title="The numbers" description="Every amount is stored with its currency. Investors see an indicative conversion next to it." />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="currency" label="Currency" error={errors.currency} className="sm:col-span-2">
          <SimpleSelect id="currency" value={draft.currency} onValueChange={(currency) => update({ currency })} options={CURRENCY_OPTIONS} placeholder="Choose a currency" aria-invalid={!!errors.currency} />
        </FormField>
        {amountField("required", "Total funding needed", { hint: approx ? `About ${formatMoney(approx)}` : undefined })}
        <FormField id="equityPercent" label="Equity offered, %" optional error={errors.equityPercent}>
          <Input id="equityPercent" inputMode="decimal" value={draft.equityPercent} onChange={(e) => update({ equityPercent: e.target.value })} aria-invalid={!!errors.equityPercent} />
        </FormField>
        {amountField("minimum", "Smallest investment", { optional: true })}
        {amountField("maximum", "Largest investment", { optional: true })}
        {amountField("revenue", "Yearly revenue", { optional: true })}
        {amountField("netProfit", "Net profit", { optional: true })}
        {amountField("valuation", "Current valuation", { optional: true, hint: "Your own estimate. Not a certified valuation." })}
      </div>

      <FormField id="useOfFunds" label="How will you use the money?" error={errors.useOfFunds}>
        <Textarea id="useOfFunds" rows={3} value={draft.useOfFunds} onChange={(e) => update({ useOfFunds: e.target.value })} aria-invalid={!!errors.useOfFunds} />
      </FormField>

      <fieldset className="space-y-3">
        <legend className="mb-1 text-sm font-medium text-ink">Split of the funds</legend>
        {draft.allocations.map((row, index) => (
          <div key={index} className="flex gap-2">
            <label className="sr-only" htmlFor={`alloc-label-${index}`}>Line {index + 1} name</label>
            <Input
              id={`alloc-label-${index}`}
              placeholder="e.g. Equipment"
              value={row.label}
              onChange={(e) => update({ allocations: draft.allocations.map((a, i) => (i === index ? { ...a, label: e.target.value } : a)) })}
            />
            <label className="sr-only" htmlFor={`alloc-pct-${index}`}>Line {index + 1} percent</label>
            <div className="relative w-28 shrink-0">
              <Input
                id={`alloc-pct-${index}`}
                inputMode="numeric"
                value={row.percent}
                onChange={(e) => update({ allocations: draft.allocations.map((a, i) => (i === index ? { ...a, percent: e.target.value } : a)) })}
                className="pr-8 text-right tabular-nums"
              />
              <span className="absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground">%</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove line ${index + 1}`}
              disabled={draft.allocations.length === 1}
              onClick={() => update({ allocations: draft.allocations.filter((_, i) => i !== index) })}
            >
              <Trash2Icon />
            </Button>
          </div>
        ))}
        <div className="flex items-center justify-between">
          <Button type="button" variant="outline" size="sm" onClick={() => update({ allocations: [...draft.allocations, { label: "", percent: "" }] })}>
            <PlusIcon /> Add a line
          </Button>
          <span className={cn("text-sm tabular-nums", total === 100 ? "text-success" : "text-warning")}>Total {total}%</span>
        </div>
        {errors.allocations && <p role="alert" className="text-sm text-destructive">{errors.allocations}</p>}
      </fieldset>

      <FormField id="expectedGrowth" label="Expected growth" optional hint="Shown to investors labelled as your forecast.">
        <Textarea id="expectedGrowth" rows={2} value={draft.expectedGrowth} onChange={(e) => update({ expectedGrowth: e.target.value })} />
      </FormField>
    </div>
  )
}

export function MediaStep({ draft, errors, update }: StepProps) {
  const photoInput = useRef<HTMLInputElement>(null)
  const videoInput = useRef<HTMLInputElement>(null)
  const docInput = useRef<HTMLInputElement>(null)

  async function addPhotos(files: FileList | null) {
    if (!files) return
    const room = uploadLimits.image.maxCount - draft.photos.length
    const accepted = [...files].slice(0, room)
    const added = []
    for (const file of accepted) {
      if (!(uploadLimits.image.types as readonly string[]).includes(file.type)) {
        toast.error(`${file.name}: use JPG, PNG or WebP.`)
        continue
      }
      if (file.size > uploadLimits.image.maxBytes) {
        toast.error(`${file.name} is larger than ${formatBytes(uploadLimits.image.maxBytes)}.`)
        continue
      }
      try {
        const src = await resizeImage(file)
        added.push({ id: `ph_${Math.random().toString(36).slice(2, 9)}`, kind: "business" as const, src, alt: file.name.replace(/\.[^.]+$/, "") })
      } catch (error) {
        toast.error(errorMessage(error))
      }
    }
    if (added.length) update({ photos: [...draft.photos, ...added] })
    if (files.length > room) toast(`Up to ${uploadLimits.image.maxCount} photos per listing.`)
  }

  async function addVideo(file: File | undefined) {
    if (!file) return
    if (!(uploadLimits.video.types as readonly string[]).includes(file.type)) return toast.error("Use MP4, MOV or WebM.")
    if (file.size > uploadLimits.video.maxBytes) return toast.error(`Videos can be up to ${formatBytes(uploadLimits.video.maxBytes)}.`)
    try {
      const seconds = await videoDuration(file)
      if (seconds > uploadLimits.video.maxSeconds) return toast.error(`Keep the pitch under ${uploadLimits.video.maxSeconds / 60} minutes.`)
      update({ video: { name: file.name, durationSeconds: seconds, sizeLabel: formatBytes(file.size) } })
      toast.success("Video added")
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  function addDocuments(files: FileList | null) {
    if (!files) return
    const docs = [...files]
      .filter((file) => {
        const ok = (uploadLimits.document.types as readonly string[]).includes(file.type) && file.size <= uploadLimits.document.maxBytes
        if (!ok) toast.error(`${file.name}: PDF or PowerPoint up to ${formatBytes(uploadLimits.document.maxBytes)}.`)
        return ok
      })
      .map((file) => newDocument(file.name, formatBytes(file.size), /deck|pitch/i.test(file.name) ? "pitch_deck" : "other", "private"))
    update({ documents: [...draft.documents, ...docs] })
  }

  return (
    <div className="space-y-10">
      <StepTitle title="Show it off" description="Photos, a short video and supporting documents. Documents are private unless you choose otherwise." />

      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h3 className="font-semibold text-ink">Photographs</h3>
            <p className="text-sm text-muted-foreground">The first photo is your cover. JPG, PNG or WebP, up to {uploadLimits.image.maxCount}.</p>
          </div>
        </div>
        <input ref={photoInput} type="file" accept={uploadLimits.image.types.join(",")} multiple className="sr-only" onChange={(e) => { void addPhotos(e.target.files); e.target.value = "" }} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {draft.photos.map((photo, index) => (
            <div key={photo.id} className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-sand">
              <Image src={photo.src} alt={photo.alt} fill sizes="200px" className="object-cover" unoptimized={photo.src.startsWith("data:")} />
              {index === 0 && <span className="absolute top-2 left-2 rounded-full bg-gold px-2 py-0.5 text-[11px] font-medium text-ink">Cover</span>}
              <button
                type="button"
                aria-label={`Remove ${photo.alt}`}
                onClick={() => update({ photos: draft.photos.filter((p) => p.id !== photo.id) })}
                className="absolute top-2 right-2 inline-flex size-8 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-soft transition-opacity group-hover:opacity-100 focus:opacity-100"
              >
                <Trash2Icon className="size-4" />
              </button>
            </div>
          ))}
          {draft.photos.length < uploadLimits.image.maxCount && (
            <button
              type="button"
              onClick={() => photoInput.current?.click()}
              className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-input bg-card text-sm text-muted-foreground transition-colors hover:border-gold hover:text-ink"
            >
              <ImagePlusIcon className="size-6" aria-hidden="true" />
              Add photos
            </button>
          )}
        </div>
        {errors.photos && <p role="alert" className="text-sm text-destructive">{errors.photos}</p>}
      </section>

      <section className="space-y-4">
        <div>
          <h3 className="font-semibold text-ink">Video pitch</h3>
          <p className="text-sm text-muted-foreground">MP4 or MOV, up to {uploadLimits.video.maxSeconds / 60} minutes. Listings with a video are watched far more.</p>
        </div>
        <input ref={videoInput} type="file" accept={uploadLimits.video.types.join(",")} className="sr-only" onChange={(e) => { void addVideo(e.target.files?.[0]); e.target.value = "" }} />
        {draft.video ? (
          <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
            <span className="flex size-11 items-center justify-center rounded-xl bg-ink text-gold"><VideoIcon className="size-5" /></span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-ink">{draft.video.name}</p>
              <p className="text-xs text-muted-foreground">
                {Math.floor(draft.video.durationSeconds / 60)}:{String(Math.round(draft.video.durationSeconds % 60)).padStart(2, "0")}
                {draft.video.sizeLabel && ` · ${draft.video.sizeLabel}`}
              </p>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={() => update({ video: undefined })}>Remove</Button>
          </div>
        ) : (
          <Button type="button" variant="outline" onClick={() => videoInput.current?.click()}>
            <UploadIcon /> Upload a video
          </Button>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h3 className="font-semibold text-ink">Supporting documents</h3>
          <p className="text-sm text-muted-foreground">Pitch deck, accounts, licences. PDF or PowerPoint. Choose who can open each one.</p>
        </div>
        <input ref={docInput} type="file" accept={uploadLimits.document.types.join(",")} multiple className="sr-only" onChange={(e) => { addDocuments(e.target.files); e.target.value = "" }} />
        {draft.documents.length > 0 && (
          <ul className="divide-y divide-border rounded-xl border border-border bg-card">
            {draft.documents.map((doc) => (
              <li key={doc.id} className="flex flex-wrap items-center gap-3 p-4">
                <FileTextIcon className="size-5 text-gold-deep" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{doc.name}</p>
                  <p className="text-xs text-muted-foreground">{doc.format} · {doc.sizeLabel}</p>
                </div>
                <label htmlFor={`vis-${doc.id}`} className="sr-only">Who can open {doc.name}</label>
                <SimpleSelect
                  id={`vis-${doc.id}`}
                  value={doc.visibility}
                  onValueChange={(v) => update({ documents: draft.documents.map((d) => (d.id === doc.id ? { ...d, visibility: (v || "private") as DocumentVisibility } : d)) })}
                  options={DOCUMENT_VISIBILITIES.map((v) => ({ value: v, label: VISIBILITY_LABELS[v] }))}
                  className="h-9 w-64"
                />
                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${doc.name}`} onClick={() => update({ documents: draft.documents.filter((d) => d.id !== doc.id) })}>
                  <Trash2Icon />
                </Button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="outline" onClick={() => docInput.current?.click()}>
            <UploadIcon /> Add documents
          </Button>
          <Link href="/ai/assistant" className="text-sm text-gold-deep underline-offset-4 hover:underline">No pitch deck yet? Make one with AI</Link>
        </div>
      </section>
    </div>
  )
}
