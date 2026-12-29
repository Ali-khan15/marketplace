import { STATUS_LABELS } from "@/modules/listings/labels"
import type { ListingStatus } from "@/modules/listings/types"
import { StatusBadge, type BadgeTone } from "./status-badge"

const STATUS_TONES: Record<ListingStatus, BadgeTone> = {
  draft: "neutral",
  pending: "warning",
  published: "success",
  rejected: "danger",
  paused: "info",
  expired: "neutral",
}

export function ListingStatusBadge({ status }: { status: ListingStatus }) {
  return (
    <StatusBadge tone={STATUS_TONES[status]} dot>
      {STATUS_LABELS[status]}
    </StatusBadge>
  )
}
