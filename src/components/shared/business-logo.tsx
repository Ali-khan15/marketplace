import type { ListingLogo } from "@/modules/listings/types"
import { cn } from "@/lib/utils"

const SIZES = {
  sm: "size-9 rounded-lg text-lg",
  md: "size-12 rounded-xl text-2xl",
  lg: "size-16 rounded-2xl text-3xl",
  xl: "size-24 rounded-3xl text-5xl",
} as const

export function BusinessLogo({
  logo,
  name,
  size = "md",
  className,
}: {
  logo: ListingLogo
  name: string
  size?: keyof typeof SIZES
  className?: string
}) {
  return (
    <span
      role="img"
      aria-label={`${name} logo`}
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-display text-white ring-1 ring-white/20",
        SIZES[size],
        className
      )}
      style={{ background: `linear-gradient(145deg, ${logo.tone}, color-mix(in oklab, ${logo.tone}, black 35%))` }}
    >
      {logo.monogram}
    </span>
  )
}
