/** Seed timestamps are relative to the moment the demo data is created, so the demo always looks fresh. */
export function createClock(now: number) {
  return {
    ago(days: number, hours = 0, minutes = 0): string {
      return new Date(now - ((days * 24 + hours) * 60 + minutes) * 60_000).toISOString()
    },
    ahead(days: number): string {
      return new Date(now + days * 24 * 60 * 60_000).toISOString()
    },
  }
}

export type Clock = ReturnType<typeof createClock>
