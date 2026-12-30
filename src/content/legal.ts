/**
 * Placeholder legal copy for the MVP. Must be replaced with text reviewed by
 * counsel in each jurisdiction served before launch (see requirements §17).
 */
export interface LegalDocument {
  title: string
  summary: string
  sections: { heading: string; body: string }[]
}

export const LEGAL_DOCUMENTS: Record<"terms" | "privacy" | "disclaimer", LegalDocument> = {
  terms: {
    title: "Terms of service",
    summary: "The rules for using Publically as a business owner, investor or visitor.",
    sections: [
      { heading: "What Publically is", body: "Publically is a marketplace that introduces businesses to potential investors and partners. It is not a bank, broker, crowdfunding platform, investment fund or financial adviser." },
      { heading: "No investment money", body: "Publically never collects, holds, transfers or distributes investment money. Any agreement between members is made directly between them, outside the platform." },
      { heading: "Your listing", body: "Business owners are responsible for the accuracy of everything they publish. Listings must not promise or guarantee returns, and every listing is reviewed before it becomes public." },
      { heading: "Acceptable use", body: "Do not post misleading, unlawful or abusive content, scrape the service, or use it to solicit payments. We may remove content or suspend accounts that break these rules." },
      { heading: "Fees", body: "Some services, such as listing fees and AI tools, are paid. Fees are for Publically's own services only and are shown before you pay." },
    ],
  },
  privacy: {
    title: "Privacy policy",
    summary: "What we collect, why, and the choices you have.",
    sections: [
      { heading: "What we collect", body: "Account details (name, email, country), the content you publish, messages you send through the platform, and basic usage data needed to run and secure the service." },
      { heading: "Contact details stay private", body: "Your email address and phone number are never shown publicly. Business owners decide which documents are shared, and only with accepted connections." },
      { heading: "Your rights", body: "You can download a copy of your data or delete your account at any time from Account settings." },
      { heading: "Security", body: "Data is encrypted in transit. Passwords are stored as salted hashes. Private documents are served through short-lived, permission-checked links." },
    ],
  },
  disclaimer: {
    title: "Disclaimer",
    summary: "Important information about investment risk.",
    sections: [
      { heading: "No guarantees", body: "Publically does not guarantee any business, investment return or the accuracy of any figure or projection submitted by users." },
      { heading: "Not financial advice", body: "Nothing on Publically, including AI-generated analysis, is financial, legal or tax advice. AI estimates are clearly labelled and are not certified valuations." },
      { heading: "Do your own research", body: "Investing in private businesses carries a high risk of loss. Seek independent professional advice before making any commitment." },
      { heading: "Local rules", body: "Rules on business introductions and investment differ by country. Members are responsible for complying with the laws that apply to them." },
    ],
  },
}
