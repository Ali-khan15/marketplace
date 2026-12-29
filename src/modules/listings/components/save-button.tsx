"use client"

import { BookmarkIcon } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { useIsSaved, useSession } from "@/demo/hooks"
import { useActions } from "@/demo/store"
import { cn, errorMessage } from "@/lib/utils"

export function useToggleSave(listingId: string) {
  const router = useRouter()
  const pathname = usePathname()
  const session = useSession()
  const saved = useIsSaved(listingId)
  const actions = useActions()

  function toggle() {
    if (!session) {
      toast("Sign in to save businesses", { description: "Saving is free and keeps your shortlist in one place." })
      router.push(`/sign-in?next=${encodeURIComponent(pathname)}`)
      return
    }
    try {
      const nowSaved = actions.listings.toggleSave(listingId)
      toast.success(nowSaved ? "Saved to your shortlist" : "Removed from your shortlist")
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  return { saved, toggle }
}

/** Round icon button that sits on top of a listing photo. */
export function SaveIconButton({ listingId, className }: { listingId: string; className?: string }) {
  const { saved, toggle } = useToggleSave(listingId)
  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        toggle()
      }}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved" : "Save this business"}
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-soft backdrop-blur transition-transform hover:scale-105",
        className
      )}
    >
      <BookmarkIcon className={cn("size-[18px]", saved && "fill-gold text-gold-deep")} />
    </button>
  )
}

export function SaveButton({ listingId, className }: { listingId: string; className?: string }) {
  const { saved, toggle } = useToggleSave(listingId)
  return (
    <Button variant="outline" size="lg" onClick={toggle} aria-pressed={saved} className={className}>
      <BookmarkIcon className={cn(saved && "fill-gold text-gold-deep")} />
      {saved ? "Saved to your shortlist" : "Save this business"}
    </Button>
  )
}
