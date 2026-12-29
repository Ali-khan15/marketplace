"use client"

import { MapPinIcon, PlayIcon, StarIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { BusinessLogo } from "@/components/shared/business-logo"
import { MoneyText } from "@/components/shared/money-text"
import { useCategoryName } from "@/demo/hooks"
import { countryName } from "@/lib/countries"
import { cn } from "@/lib/utils"
import { OPPORTUNITY_LABELS, STAGE_LABELS } from "../labels"
import type { Listing } from "../types"
import { SaveIconButton } from "./save-button"

export function ListingCard({ listing, className, priority = false }: { listing: Listing; className?: string; priority?: boolean }) {
  const category = useCategoryName(listing.categoryId)
  const primaryOpportunity = listing.opportunityTypes[0]

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift",
        className
      )}
    >
      <div className="relative">
      <div className="relative aspect-[16/10] overflow-hidden bg-sand">
        <Image
          src={listing.coverImage}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex gap-1.5">
          {listing.isFeatured && (
            <span className="inline-flex h-7 items-center gap-1 rounded-full bg-gold px-2.5 text-xs font-medium text-ink">
              <StarIcon className="size-3 fill-current" aria-hidden="true" /> Featured
            </span>
          )}
          {listing.video && (
            <span className="inline-flex h-7 items-center gap-1 rounded-full bg-ink/70 px-2.5 text-xs font-medium text-white backdrop-blur">
              <PlayIcon className="size-3 fill-current" aria-hidden="true" /> Video pitch
            </span>
          )}
        </div>
      </div>
        <SaveIconButton listingId={listing.id} className="absolute top-3 right-3 z-10" />
        <BusinessLogo logo={listing.logo} name={listing.businessName} size="md" className="absolute -bottom-6 left-5 shadow-lift" />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5 pt-9">
        <div className="space-y-1.5">
          <h3 className="text-lg leading-snug font-semibold text-ink">
            <Link href={`/businesses/${listing.slug}`} className="after:absolute after:inset-0 after:content-['']">
              {listing.businessName}
            </Link>
          </h3>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPinIcon className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {listing.city}, {countryName(listing.countryCode)} · {category}
            </span>
          </p>
        </div>
        <p className="line-clamp-2 text-sm leading-relaxed text-ink/75">{listing.summary}</p>
        <div className="flex flex-wrap gap-1.5">
          {primaryOpportunity && (
            <span className="rounded-full bg-gold-soft px-2.5 py-1 text-xs font-medium text-gold-deep">
              {OPPORTUNITY_LABELS[primaryOpportunity]}
            </span>
          )}
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
            {STAGE_LABELS[listing.stage]}
          </span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border/70 pt-4">
          <div>
            <p className="text-[0.7rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">Seeking</p>
            <MoneyText value={listing.funding.required} showApprox className="text-lg font-semibold text-ink" />
          </div>
          {listing.funding.equityPercent !== undefined && (
            <div className="text-right">
              <p className="text-[0.7rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">Equity</p>
              <p className="text-lg font-semibold text-ink tabular-nums">{listing.funding.equityPercent}%</p>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

export function ListingCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="aspect-[16/10] animate-pulse bg-sand" />
      <div className="space-y-3 p-5 pt-9">
        <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-10 w-full animate-pulse rounded bg-muted" />
        <div className="h-12 w-1/2 animate-pulse rounded bg-muted" />
      </div>
    </div>
  )
}
