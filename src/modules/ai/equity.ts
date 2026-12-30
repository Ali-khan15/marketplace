/**
 * Equity maths used by the equity guidance tool. Pure functions, no AI:
 * the AI layer in Phase 3 explains these numbers, it doesn't invent them.
 */
export interface EquityScenario {
  label: string
  preMoney: number
  postMoney: number
  investorPercent: number
  founderPercent: number
}

export function equityScenario(label: string, preMoney: number, investment: number, founderStakeBefore = 100): EquityScenario {
  const postMoney = preMoney + investment
  const investorPercent = postMoney > 0 ? (investment / postMoney) * 100 : 0
  return {
    label,
    preMoney,
    postMoney,
    investorPercent,
    founderPercent: (founderStakeBefore * (100 - investorPercent)) / 100,
  }
}

/** Shows how the same raise looks at a lower and a higher valuation. */
export function valuationRange(preMoney: number, investment: number, founderStakeBefore = 100): EquityScenario[] {
  return [
    equityScenario("Lower valuation (−25%)", preMoney * 0.75, investment, founderStakeBefore),
    equityScenario("Your valuation", preMoney, investment, founderStakeBefore),
    equityScenario("Higher valuation (+25%)", preMoney * 1.25, investment, founderStakeBefore),
  ]
}
