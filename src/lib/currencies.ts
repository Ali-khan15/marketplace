/** Every ISO 4217 code the runtime knows, so owners can list in any currency. */
export const ALL_CURRENCIES: string[] = (() => {
  try {
    return Intl.supportedValuesOf("currency")
  } catch {
    return ["EUR", "GBP", "USD"]
  }
})()

const currencyNames = new Intl.DisplayNames(["en"], { type: "currency" })

export function currencyName(code: string): string {
  try {
    return currencyNames.of(code) ?? code
  } catch {
    return code
  }
}
