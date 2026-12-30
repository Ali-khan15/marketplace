"use client"

import { PauseIcon, PlayIcon } from "lucide-react"
import Image from "next/image"
import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import type { Listing } from "../types"

const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`

/**
 * Pitch player. In production the source is a streaming URL from the video
 * provider; the demo plays a timeline over the poster frame.
 */
export function VideoPitchDialog({
  listing,
  open,
  onOpenChange,
}: {
  listing: Listing
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const duration = listing.video?.durationSeconds ?? 0
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setElapsed((value) => {
        if (value + 1 >= duration) {
          setPlaying(false)
          return duration
        }
        return value + 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [playing, duration])

  function handleOpenChange(next: boolean) {
    if (!next) {
      setPlaying(false)
      setElapsed(0)
    }
    onOpenChange(next)
  }

  if (!listing.video) return null

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="overflow-hidden bg-ink p-0 text-ivory ring-white/10 sm:max-w-4xl" showCloseButton>
        <DialogTitle className="sr-only">{listing.businessName} video pitch</DialogTitle>
        <DialogDescription className="sr-only">The owner explains the business and the opportunity.</DialogDescription>
        <div className="relative aspect-video">
          <Image src={listing.video.posterSrc} alt="" fill sizes="900px" className="object-cover opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause" : "Play"}
            className="absolute top-1/2 left-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold text-ink shadow-lift transition-transform hover:scale-105"
          >
            {playing ? <PauseIcon className="size-7 fill-current" /> : <PlayIcon className="ml-1 size-7 fill-current" />}
          </button>
          <div className="absolute inset-x-0 bottom-0 space-y-3 p-6">
            <p className="font-display text-2xl">{listing.businessName} · Video pitch</p>
            <div className="flex items-center gap-3 text-xs tabular-nums">
              <span>{formatTime(elapsed)}</span>
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
                <div className="h-full bg-gold transition-[width] duration-1000 ease-linear" style={{ width: `${(elapsed / duration) * 100}%` }} />
              </div>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
