import { format, formatDistanceToNowStrict, isToday, isYesterday } from "date-fns"

/** Timestamps are stored as ISO-8601 UTC strings and shown in the viewer's own time zone. */
export type IsoDateTime = string

export function formatDate(iso: IsoDateTime): string {
  return format(new Date(iso), "d MMM yyyy")
}

export function formatDateTime(iso: IsoDateTime): string {
  return format(new Date(iso), "d MMM yyyy, HH:mm")
}

export function formatRelative(iso: IsoDateTime): string {
  const date = new Date(iso)
  if (isToday(date)) {
    const diffMinutes = (Date.now() - date.getTime()) / 60_000
    return diffMinutes < 1 ? "Just now" : `${formatDistanceToNowStrict(date)} ago`
  }
  if (isYesterday(date)) return `Yesterday, ${format(date, "HH:mm")}`
  return format(date, "d MMM")
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value)
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("")
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

export function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`
}
