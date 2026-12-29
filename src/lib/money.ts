/**
 * Money is always stored as an integer amount in the currency's minor unit
 * together with its ISO 4217 code. Never store a bare number or a symbol.
 */
export type CurrencyCode = string

export interface Money {
  amountMinor: number
  currency: CurrencyCode
}

const fractionDigitsCache = new Map<string, number>()

export function fractionDigits(currency: CurrencyCode): number {
  const cached = fractionDigitsCache.get(currency)
  if (cached !== undefined) return cached
  let digits = 2
  try {
    digits =
      new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions()
        .maximumFractionDigits ?? 2
  } catch {
    digits = 2
  }
  fractionDigitsCache.set(currency, digits)
  return digits
}

/** Build a Money value from a human (major-unit) amount, e.g. 2_160_000 NAD. */
export function money(amountMajor: number, currency: CurrencyCode): Money {
  return { amountMinor: Math.round(amountMajor * 10 ** fractionDigits(currency)), currency }
}

export function toMajor(value: Money): number {
  return value.amountMinor / 10 ** fractionDigits(value.currency)
}

interface FormatOptions {
  compact?: boolean
}

/** "NAD 2,160,000" or, compact, "NAD 2.16M". Codes, not symbols, so amounts are never ambiguous. */
export function formatMoney(value: Money, { compact = false }: FormatOptions = {}): string {
  const amount = toMajor(value)
  const number = new Intl.NumberFormat("en", {
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 2 : 0,
  }).format(amount)
  return `${value.currency} ${number}`
}
