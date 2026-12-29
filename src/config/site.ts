export const siteConfig = {
  name: "Publically",
  tagline: "Good Businesses Deserve Good Investors.",
  description:
    "Publically is a global marketplace connecting entrepreneurs with investors, partners, franchisees and buyers. Browse opportunities for free and negotiate directly.",
  /** Shown wherever money is discussed. Publically never touches investment funds. */
  moneyDisclaimer:
    "Publically connects people. It never collects, holds or transfers investment money, and it does not guarantee any business, return or projection.",
}

export const mainNav = [
  { href: "/discover", label: "Discover" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
] as const

export const footerNav = [
  {
    title: "Marketplace",
    links: [
      { href: "/discover", label: "Discover businesses" },
      { href: "/discover?featured=1", label: "Featured opportunities" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/pricing", label: "Pricing" },
    ],
  },
  {
    title: "For businesses",
    links: [
      { href: "/listings/new", label: "List your business" },
      { href: "/dashboard/business", label: "Business dashboard" },
      { href: "/ai/assistant", label: "AI Business Assistant" },
    ],
  },
  {
    title: "For investors",
    links: [
      { href: "/dashboard/investor", label: "Investor dashboard" },
      { href: "/ai/analyst", label: "AI Investor Analyst" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/legal/terms", label: "Terms of service" },
      { href: "/legal/privacy", label: "Privacy policy" },
      { href: "/legal/disclaimer", label: "Disclaimer" },
    ],
  },
] as const
