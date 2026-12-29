"use client"

import { SearchIcon, SearchXIcon, SlidersHorizontalIcon, XIcon } from "lucide-react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { EmptyState } from "@/components/shared/empty-state"
import { SimpleSelect } from "@/components/shared/simple-select"
import { useCategories, usePublishedListings } from "@/demo/hooks"
import { ListingCard } from "@/modules/listings/components/listing-card"
import { activeFilterCount, applyFilters, DEFAULT_FILTERS, parseFilters, serializeFilters, type DiscoveryFilters } from "../filters"
import { FilterPanel } from "./filter-panel"

const SORT_OPTIONS = [
  { value: "featured", label: "Featured first" },
  { value: "newest", label: "Newest" },
  { value: "funding_asc", label: "Lowest funding" },
  { value: "funding_desc", label: "Highest funding" },
]

export function DiscoverView() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const filters = useMemo(() => parseFilters(new URLSearchParams(params.toString())), [params])
  const listings = usePublishedListings()
  const categories = useCategories()
  const [search, setSearch] = useState(filters.q)

  const update = useCallback(
    (patch: Partial<DiscoveryFilters>) => {
      const query = serializeFilters({ ...filters, ...patch })
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
    },
    [filters, pathname, router]
  )

  const results = useMemo(
    () =>
      applyFilters(listings, filters, {
        categorySlugToId: new Map(categories.map((c) => [c.slug, c.id])),
        categoryNameById: new Map(categories.map((c) => [c.id, c.name])),
      }),
    [listings, filters, categories]
  )
  const filterCount = activeFilterCount(filters) - (filters.q ? 1 : 0)
  const clearAll = () => {
    setSearch("")
    update(DEFAULT_FILTERS)
  }

  return (
    <div className="container-page grid gap-10 py-12 lg:grid-cols-[280px_1fr]">
      <aside aria-label="Filters" className="hidden lg:block">
        <div className="sticky top-28 space-y-6 rounded-2xl border border-border bg-card p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-ink">Filters</h2>
            {filterCount > 0 && (
              <Button variant="link" size="xs" onClick={clearAll}>
                Clear all
              </Button>
            )}
          </div>
          <FilterPanel filters={filters} onChange={update} listings={listings} idPrefix="desktop" />
        </div>
      </aside>

      <div className="min-w-0 space-y-6">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            update({ q: search })
          }}
          className="flex items-center gap-2 rounded-full border border-input bg-card p-1.5 pl-5 shadow-soft focus-within:border-gold"
        >
          <SearchIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <label htmlFor="discover-search" className="sr-only">
            Search by business, city or keyword
          </label>
          <input
            id="discover-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by business, city or keyword"
            className="h-10 min-w-0 flex-1 bg-transparent text-[0.95rem] placeholder:text-muted-foreground focus:outline-none"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearch("")
                update({ q: "" })
              }}
              className="inline-flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-sand"
            >
              <XIcon className="size-4" />
            </button>
          )}
          <Button type="submit">Search</Button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            <span className="font-semibold text-ink tabular-nums">{results.length}</span>{" "}
            {results.length === 1 ? "opportunity" : "opportunities"}
            {filters.q && (
              <>
                {" "}
                for <span className="font-medium text-ink">&ldquo;{filters.q}&rdquo;</span>
              </>
            )}
          </p>
          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger
                render={
                  <Button variant="outline" size="sm" className="lg:hidden">
                    <SlidersHorizontalIcon /> Filters{filterCount > 0 && ` (${filterCount})`}
                  </Button>
                }
              />
              <SheetContent side="left" className="w-[90%] gap-0 bg-ivory p-0 sm:max-w-sm">
                <SheetHeader className="border-b px-6 py-5">
                  <SheetTitle className="font-display text-2xl font-normal">Filters</SheetTitle>
                </SheetHeader>
                <div className="overflow-y-auto p-6">
                  <FilterPanel filters={filters} onChange={update} listings={listings} idPrefix="mobile" />
                  {filterCount > 0 && (
                    <Button variant="outline" className="mt-6 w-full" onClick={clearAll}>
                      Clear all filters
                    </Button>
                  )}
                </div>
              </SheetContent>
            </Sheet>
            <label htmlFor="discover-sort" className="sr-only">
              Sort by
            </label>
            <SimpleSelect
              id="discover-sort"
              value={filters.sort}
              onValueChange={(sort) => update({ sort: (sort || "featured") as DiscoveryFilters["sort"] })}
              options={SORT_OPTIONS}
              className="h-9 w-44"
            />
          </div>
        </div>

        {results.length === 0 ? (
          <EmptyState
            icon={SearchXIcon}
            title="No businesses match these filters"
            description="Try a higher funding limit, a different country, or clear the filters to see everything."
            action={<Button onClick={clearAll}>Clear filters</Button>}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((listing, index) => (
              <ListingCard key={listing.id} listing={listing} priority={index < 3} />
            ))}
          </div>
        )}
        <p className="pt-4 text-xs text-muted-foreground">
          Converted amounts use indicative exchange rates for display only. Each figure is stored in the currency the
          owner entered.
        </p>
      </div>
    </div>
  )
}
