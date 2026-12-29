"use client"

import { useSearchParams } from "next/navigation"
import { useEffect } from "react"

/** Deep links such as ?tab=requests (used in notification emails) scroll to that section. */
export function useScrollToTab() {
  const tab = useSearchParams().get("tab")
  useEffect(() => {
    if (!tab) return
    const el = document.getElementById(tab)
    if (el) window.setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 150)
  }, [tab])
}

export function greeting(date = new Date()): string {
  const hour = date.getHours()
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"
}
