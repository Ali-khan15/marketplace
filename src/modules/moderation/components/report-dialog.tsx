"use client"

import { FlagIcon } from "lucide-react"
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
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useSession } from "@/demo/hooks"
import { useActions } from "@/demo/store"
import { errorMessage } from "@/lib/utils"

export function ReportDialog({ listingId, businessName }: { listingId: string; businessName: string }) {
  const session = useSession()
  const actions = useActions()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState("")

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="ghost" size="sm" className="text-muted-foreground">
            <FlagIcon /> Report this listing
          </Button>
        }
      />
      <DialogContent className="gap-5 p-7 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal">Report {businessName}</DialogTitle>
          <DialogDescription>
            Our team reviews every report. Tell us what looks misleading, unsafe or against the rules.
          </DialogDescription>
        </DialogHeader>
        {session ? (
          <div className="space-y-2">
            <Label htmlFor="report-reason">What&rsquo;s wrong?</Label>
            <Textarea id="report-reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={4} />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Sign in to report a listing.</p>
        )}
        <DialogFooter>
          <Button
            disabled={!session}
            onClick={() => {
              try {
                actions.listings.reportListing(listingId, reason)
                toast.success("Thank you. Our team will review this listing.")
                setReason("")
                setOpen(false)
              } catch (error) {
                toast.error(errorMessage(error))
              }
            }}
          >
            Send report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
