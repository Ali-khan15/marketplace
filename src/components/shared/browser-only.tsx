"use client"

import { Suspense, use, type ReactNode } from "react"
import { browser } from "react-dom"

function Gate({ children }: { children: ReactNode }) {
  use(browser("Demo data is stored in this browser, so this part renders on the client."))
  return children
}

/**
 * Renders children only in the browser. Used around anything that reads the
 * demo data store, so the server-rendered shell never mismatches it.
 * With the real backend these boundaries become ordinary server data fetches.
 */
export function BrowserOnly({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <Suspense fallback={fallback}>
      <Gate>{children}</Gate>
    </Suspense>
  )
}
