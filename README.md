# Publically

**Good Businesses Deserve Good Investors.**

A global marketplace that connects businesses seeking investment, partners, franchisees or buyers with investors, from day one in every country. Publically is a connection platform: it never collects, holds or transfers investment money.

> **Current state: interactive front-end demo.** Every Phase 1 flow works end to end in the browser, using sample data saved in the browser's local storage. There is no server or database yet. The data layer is isolated in `src/demo/` so the real backend replaces it without changing the pages.

---

## Quick start

Requirements: Node.js 20 or newer (tested on 22.12) and npm.

```bash
npm install
npm run dev          # http://localhost:3000
```

### Presenting the demo

- **Sign in in one click.** `/sign-in` has buttons for four sample accounts. Any sample email also works with the password `demo1234`.

  | Account | Who | Lands on |
  | --- | --- | --- |
  | Business owner | Amara Haufiku, Marula Cold Press | Business dashboard |
  | Investor | Daniel Okafor | Investor dashboard |
  | Owner and investor | Sofia Marques | Both dashboards, with a switcher |
  | Administrator | Lena Varga | Admin console |

- **Demo controls** (gold-starred button, bottom left) switch accounts instantly, show the **email outbox** (every notification "sends" an email there), and **reset all sample data**.
- Sample data lives in your browser only. Resetting, or opening the site in a new browser, starts fresh.

### A five-minute walkthrough

1. **Homepage → Discover.** Filter by country, industry, stage, ticket size, revenue, equity or currency. Filters live in the URL, so any search can be shared.
2. **Open Marula Cold Press.** Gallery, video pitch, owner-stated financials, use of funds, and documents locked until a connection is accepted.
3. **As Daniel (investor)**, save a business and **Contact the owner** with an intent and a note.
4. **As Amara (owner)**, accept the request in the business dashboard, then reply in **Messages**.
5. **As Amara**, **Create a listing** (five guided steps with a live preview) and submit it.
6. **As Lena (admin)**, approve or reject it, with automatic checks for photos and banned claims such as "guaranteed returns". Approval emails the owner and puts the listing live in Discover.
7. Open **Reports** to remove the deliberately misleading "Quick Gold Returns" listing, and see the **Audit log**.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server on port 3000 |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint (Next.js core web vitals + TypeScript rules) |
| `npm run typecheck` | Strict TypeScript check |
| `npm run test:e2e` | Playwright end-to-end tests, desktop and mobile. Run `npx playwright install chromium` once first |
| `npm run screenshots -- <outDir> [--as=u_amara] /path …` | Full-page screenshots at 1440 px and 390 px |

## Architecture

```
src/
├─ app/                    Routes only: thin pages that compose modules
│  ├─ (site)/              Public pages, dashboards, messages, admin (shared header and footer)
│  └─ (auth)/              Sign in, sign up, verify email, reset password (split-screen layout)
├─ modules/                One folder per feature: types, labels, pure logic, components
│  ├─ listings/            Listing model, cards, detail page, five-step wizard
│  ├─ discovery/           Filter model (URL ↔ filters ↔ results) and Discover UI
│  ├─ connections/         Connection requests (intents, accept or decline)
│  ├─ messaging/           Inbox and threads
│  ├─ notifications/       In-app notifications, mirrored to email
│  ├─ moderation/          Approval queue, reports, categories, audit log
│  ├─ dashboard/           Business and investor dashboards
│  ├─ users/ auth/         Accounts, roles, settings, guards and redirects
│  ├─ ai/                  Phase 3 previews; the equity maths is real and pure
│  └─ marketing/ categories/
├─ demo/                   The swappable data layer (to be replaced by the API)
│  ├─ seed/                Sample users, 20 listings in 16 countries, activity history
│  ├─ store/               Zustand store; actions/ enforce permissions like the API will
│  └─ hooks.ts             Typed selectors used by the UI
├─ components/             ui/ (shadcn on Base UI), layout/, shared/, brand/
├─ lib/                    money, fx, countries, currencies, dates, media helpers
├─ config/                 Site navigation, upload limits
└─ content/                Legal copy (draft, needs legal review)
```

### Decisions that matter

- **Money is never a bare number.** Every amount is `{ amountMinor, currency }`, an integer in the currency's minor unit plus its ISO 4217 code (`src/lib/money.ts`). Zero-decimal currencies such as JPY are handled. Conversions are for display and cross-currency filtering only (`src/lib/fx.ts`).
- **No hard-coded countries.** All 249 ISO countries and every runtime-known currency are available. Names come from `Intl`, ready for translation.
- **Permissions sit in the action layer, not the buttons.** `src/demo/store/actions/*` check the session, role, ownership, email verification and state transitions, then throw typed errors (`unauthenticated`, `forbidden`, `invalid`, `not_found`). The API will run the same checks on the server.
- **Moderation before publishing.** Only `published` listings are public. Editing a live listing sends it back to review.
- **Private by default.** Contact details are never shown. Documents are `public`, `connections` (unlocked by an accepted request) or `private`.
- **Built for Next.js 16 Cache Components.** Static shells are prerendered. Browser-only data renders inside `use(browser())` boundaries (`src/components/shared/browser-only.tsx`), and these become server data fetches once the backend exists.
- **Accessible and responsive.** Semantic tables and landmarks, labelled controls, visible focus, reduced-motion support, and layouts tested at 390 px and 1440 px.

## Design

Based on the Publically design preview, restyled for a premium feel: deep ink navy, ivory ground and a restrained champagne-gold accent (`src/app/globals.css`). Type is Instrument Serif for display and Geist for UI. Photography is from Unsplash (see `THIRD_PARTY_NOTICES.md`).

## Phase 1 acceptance criteria

| # | Criterion | Status in this demo |
| --- | --- | --- |
| 1 | Register and log in | ✅ Sign-up with role choice, email verification step, sign-in, password reset request |
| 2 | One account as both owner and investor | ✅ Choose both at sign-up or turn roles on and off in Settings; dashboard switcher |
| 3 | Create and submit an opportunity | ✅ Five-step wizard, drafts, edit, pause, resume, delete |
| 4 | Admin approves or rejects | ✅ Queue with checks; rejection reason emailed to the owner |
| 5 | Approved listings appear in the marketplace | ✅ Only published listings are public |
| 6 | Browse and filter | ✅ Ten filters plus search and sort, all in the URL |
| 7 | Save and contact businesses | ✅ Shortlist and connection requests with five intents |
| 8 | Businesses receive and respond to requests | ✅ Accept or decline; acceptance opens messaging and shared documents |
| 15 | Relevant notifications | ✅ In-app plus email (outbox in the demo) for approvals, rejections, interest, acceptances and messages |
| 16 | No investment money passes through Publically | ✅ No payment flows exist; stated throughout the UI and terms |
| 17 | Desktop, tablet and mobile | ✅ Responsive layouts; e2e tests run on desktop and a Pixel 7 profile |
| 9–14 | Payments and AI | ⏳ Phase 2 and 3. Pricing and AI pages are previews; the equity calculator works |

**Covered by automated tests** (`tests/e2e`): browse and filter as a visitor, create → submit → approve → visible, save → contact → accept → message, dual-role account, sign-up with email confirmation (desktop and mobile), and auth and role enforcement.

## Next phase: real backend

The plan agreed before the demo still applies. In short:

1. **PostgreSQL + Drizzle ORM.** Each collection in `src/demo/types.ts` maps to a table.
2. **Auth** adapted from `nextjs/saas-starter`: hashed passwords, revocable database sessions in HttpOnly cookies, email verification and reset tokens, and a server-side guard in `proxy.ts` plus per-request checks.
3. Port `src/demo/store/actions/*` to server functions with zod validation and database-backed rate limits.
4. **Files** on S3 or Cloudflare R2 behind signed, expiring URLs. **Email** through Resend.
5. Swap `src/demo/hooks.ts` for server data fetching. The page components stay as they are.

Environment variables for that phase are listed in `.env.example`. Never commit real values.

## Deploying the demo

The demo has no backend, so it deploys anywhere that runs Next.js:

```bash
npm i -g vercel   # once
vercel            # preview URL
vercel --prod     # production URL
```

Each visitor gets their own copy of the sample data in their browser.

## Important notices

- Legal pages are drafts. Get jurisdiction-specific legal advice before launch, especially on whether introductions, AI guidance or fees trigger financial or securities rules.
- Sample businesses, people and figures are fictional and for demonstration only.
