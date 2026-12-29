import Link from "next/link"
import { cn } from "@/lib/utils"

/** Two overlapping rings: a business and an investor meeting in the middle. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-7", className)}>
      <circle cx="12" cy="16" r="8.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="20" cy="16" r="8.5" fill="none" stroke="var(--gold)" strokeWidth="2.2" />
    </svg>
  )
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <Link
      href="/"
      aria-label="Publically home"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-md",
        tone === "light" ? "text-white" : "text-ink",
        className
      )}
    >
      <LogoMark />
      <span className="font-display text-[1.7rem] leading-none tracking-tight">Publically</span>
    </Link>
  )
}
