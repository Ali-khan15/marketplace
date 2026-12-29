import Image from "next/image"
import { initials } from "@/lib/format"
import { cn } from "@/lib/utils"

const SIZES = { sm: 32, md: 40, lg: 56, xl: 88 } as const

export function UserAvatar({
  name,
  src,
  size = "md",
  className,
}: {
  name: string
  src?: string
  size?: keyof typeof SIZES
  className?: string
}) {
  const px = SIZES[size]
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-sand font-medium text-ink ring-1 ring-border",
        className
      )}
      style={{ width: px, height: px, fontSize: px * 0.36 }}
    >
      {src ? (
        <Image src={src} alt="" fill sizes={`${px}px`} className="object-cover" />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
      <span className="sr-only">{name}</span>
    </span>
  )
}
