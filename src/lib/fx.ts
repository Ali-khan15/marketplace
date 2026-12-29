import { money, toMajor, type CurrencyCode, type Money } from "./money"

/**
 * Indicative USD value of one unit of each currency, used only to show
 * "about USD …" next to an amount and to compare amounts across currencies
 * in filters. In production these come from a daily ECB feed (Frankfurter)
 * and are cached in the exchange_rates table. Stored amounts never change.
 */
const USD_PER_UNIT: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 1.08,
  GBP: 1.27,
  CHF: 1.12,
  AUD: 0.66,
  NZD: 0.6,
  CAD: 0.73,
  SGD: 0.74,
  JPY: 0.0066,
  CNY: 0.138,
  KRW: 0.00073,
  AED: 0.2723,
  SAR: 0.2667,
  QAR: 0.2747,
  NOK: 0.093,
  SEK: 0.095,
  DKK: 0.145,
  PLN: 0.25,
  TRY: 0.03,
  ZAR: 0.054,
  NAD: 0.0556,
  KES: 0.0077,
  GHS: 0.065,
  NGN: 0.00065,
  EGP: 0.02,
  MAD: 0.1,
  MXN: 0.0556,
  BRL: 0.18,
  COP: 0.00025,
  CLP: 0.00105,
  PEN: 0.27,
  PHP: 0.017,
  IDR: 0.000063,
  MYR: 0.22,
  THB: 0.028,
  VND: 0.00004,
  INR: 0.012,
  PKR: 0.0036,
  BDT: 0.0084,
  LKR: 0.0033,
}

export const SUPPORTED_DISPLAY_CURRENCIES = Object.keys(USD_PER_UNIT).sort()

export function hasRate(currency: CurrencyCode): boolean {
  return currency in USD_PER_UNIT
}

export function convert(value: Money, to: CurrencyCode): Money | null {
  const from = USD_PER_UNIT[value.currency]
  const target = USD_PER_UNIT[to]
  if (!from || !target) return null
  return money((toMajor(value) * from) / target, to)
}

/** USD major-unit value, or null when no rate is known. */
export function toUsd(value: Money): number | null {
  const converted = convert(value, "USD")
  return converted ? toMajor(converted) : null
}

/** Rounds to a "presentable" figure so converted amounts don't look falsely precise. */
export function approximately(value: Money, to: CurrencyCode = "USD"): Money | null {
  if (value.currency === to) return null
  const converted = convert(value, to)
  if (!converted) return null
  const major = toMajor(converted)
  const step = major >= 1_000_000 ? 10_000 : major >= 100_000 ? 1_000 : 100
  return money(Math.round(major / step) * step, to)
}
