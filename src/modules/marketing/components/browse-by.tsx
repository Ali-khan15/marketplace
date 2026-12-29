"use client"

import { ArrowUpRightIcon } from "lucide-react"
import Link from "next/link"
import { useMemo } from "react"
import { useCategories, usePublishedListings } from "@/demo/hooks"
import { countryName } from "@/lib/countries"
import { categoryIcon } from "@/modules/categories/icons"

export function BrowseByIndustry() {
  const categories = useCategories()
  const listings = usePublishedListings()
  const counts = useMemo(() => {
    const map = new Map<string, number>()
    for (const l of listings) map.set(l.categoryId, (map.get(l.categoryId) ?? 0) + 1)
    return map
  }, [listings])

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {categories
        .filter((c) => c.isActive)
        .map((category) => {
          const Icon = categoryIcon(category.slug)
          const count = counts.get(category.id) ?? 0
          return (
            <li key={category.id}>
              <Link
                href={`/discover?category=${category.slug}`}
                className="group flex h-full items-center gap-3 rounded-xl border border-border bg-card px-4 py-4 transition-all hover:border-gold/60 hover:shadow-soft"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-sand text-ink transition-colors group-hover:bg-gold-soft group-hover:text-gold-deep">
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-ink">{category.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {count === 0 ? "Be the first" : `${count} ${count === 1 ? "opportunity" : "opportunities"}`}
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
    </ul>
  )
}

export function BrowseByCountry() {
  const listings = usePublishedListings()
  const countries = useMemo(() => {
    const map = new Map<string, number>()
    for (const l of listings) map.set(l.countryCode, (map.get(l.countryCode) ?? 0) + 1)
    return [...map.entries()]
      .map(([code, count]) => ({ code, name: countryName(code), count }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [listings])

  return (
    <ul className="flex flex-wrap gap-2.5">
      {countries.map((country) => (
        <li key={country.code}>
          <Link
            href={`/discover?country=${country.code}`}
            className="group inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-sm text-ivory transition-colors hover:border-gold hover:bg-white/10"
          >
            {country.name}
            <span className="text-xs text-ivory/60 tabular-nums">{country.count}</span>
            <ArrowUpRightIcon className="size-3.5 text-gold opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
