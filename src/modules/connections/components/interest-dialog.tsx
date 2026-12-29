"use client"

import { LockIcon, SendIcon } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { useActions } from "@/demo/store"
import { errorMessage } from "@/lib/utils"
import type { Listing } from "@/modules/listings/types"
import { INTENT_LABELS, INTENTS, type Intent } from "../types"

const MAX_LENGTH = 1000

/** Investors pick an intent and add a note. The owner sees it and decides whether to connect. */
export function InterestDialog({
  listing,
  open,
  onOpenChange,
  defaultIntent = "invest",
}: {
  listing: Listing
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultIntent?: Intent
}) {
  const actions = useActions()
  const [intent, setIntent] = useState<Intent>(defaultIntent)
  const [message, setMessage] = useState("")
  const [submitting, setSubmitting] = useState(false)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    try {
      actions.connections.sendRequest({ listingId: listing.id, intent, message })
      toast.success("Request sent", {
        description: `${listing.businessName} has been notified by email. You'll hear back here.`,
      })
      setMessage("")
      onOpenChange(false)
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-6 p-7 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-normal">Contact {listing.businessName}</DialogTitle>
          <DialogDescription>
            The owner can accept or decline. If they accept, you can message each other and open shared documents.
          </DialogDescription>
        </DialogHeader>
        <form id="interest-form" onSubmit={submit} className="space-y-6">
          <fieldset className="space-y-3">
            <legend className="mb-3 text-sm font-medium text-ink">What are you interested in?</legend>
            <RadioGroup value={intent} onValueChange={(value) => setIntent(value as Intent)} className="gap-2">
              {INTENTS.map((value) => (
                <Label
                  key={value}
                  htmlFor={`intent-${value}`}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-sm font-normal transition-colors has-data-checked:border-gold has-data-checked:bg-gold-soft/50"
                >
                  <RadioGroupItem id={`intent-${value}`} value={value} />
                  {INTENT_LABELS[value]}
                </Label>
              ))}
            </RadioGroup>
          </fieldset>
          <div className="space-y-2">
            <Label htmlFor="interest-message">Message to the owner (optional)</Label>
            <Textarea
              id="interest-message"
              value={message}
              maxLength={MAX_LENGTH}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Introduce yourself and say what you'd like to know."
              rows={4}
            />
            <p className="text-right text-xs text-muted-foreground tabular-nums">
              {message.length} / {MAX_LENGTH}
            </p>
          </div>
        </form>
        <DialogFooter className="flex-col gap-4 sm:flex-col">
          <Button type="submit" form="interest-form" size="lg" disabled={submitting} className="w-full">
            <SendIcon /> Send request
          </Button>
          <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <LockIcon className="size-3.5" aria-hidden="true" /> Your email and phone stay private until you choose to share
            them.
          </p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
