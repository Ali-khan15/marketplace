"use client"

import { ArrowRightIcon, SearchIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

export function HeroSearch() {
  const router = useRouter()
  const [query, setQuery] = useState("")

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        router.push(query.trim() ? `/discover?q=${encodeURIComponent(query.trim())}` : "/discover")
      }}
      className="flex w-full max-w-xl items-center gap-2 rounded-full border border-white/20 bg-white/10 p-1.5 pl-5 backdrop-blur-md focus-within:border-gold/70"
    >
      <SearchIcon className="size-4 shrink-0 text-white/70" aria-hidden="true" />
      <label htmlFor="hero-search" className="sr-only">
        Search opportunities
      </label>
      <input
        id="hero-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by business, city or industry"
        className="h-11 min-w-0 flex-1 bg-transparent text-[0.95rem] text-white placeholder:text-white/60 focus:outline-none"
      />
      <button
        type="submit"
        aria-label="Search"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-gold text-ink transition-colors hover:bg-[#c7a76b]"
      >
        <ArrowRightIcon className="size-4" />
      </button>
    </form>
  )
}
