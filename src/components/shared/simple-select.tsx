"use client"

import { useMemo } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

export interface SelectOption {
  value: string
  label: string
}

interface SimpleSelectProps {
  id?: string
  value: string
  onValueChange: (value: string) => void
  options: readonly SelectOption[]
  placeholder?: string
  /** Adds a first option that clears the value. */
  allowClear?: string
  className?: string
  "aria-label"?: string
  "aria-invalid"?: boolean
}

const CLEAR = "__clear__"

/** A labelled, single-value select with an optional "Any …" option. Empty string means no value. */
export function SimpleSelect({
  id,
  value,
  onValueChange,
  options,
  placeholder = "Select",
  allowClear,
  className,
  ...aria
}: SimpleSelectProps) {
  const items = useMemo(() => {
    const map: Record<string, string> = Object.fromEntries(options.map((o) => [o.value, o.label]))
    if (allowClear) map[CLEAR] = allowClear
    return map
  }, [options, allowClear])

  return (
    <Select
      items={items}
      value={value || null}
      onValueChange={(next) => onValueChange(!next || next === CLEAR ? "" : String(next))}
    >
      <SelectTrigger id={id} className={cn("w-full", className)} {...aria}>
        <SelectValue placeholder={allowClear ?? placeholder} />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} className="max-h-80">
        {allowClear && <SelectItem value={CLEAR}>{allowClear}</SelectItem>}
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
