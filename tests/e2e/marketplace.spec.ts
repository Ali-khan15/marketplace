import { expect, test, type Page } from "@playwright/test"
import path from "node:path"

/** Signs in with a seeded demo account via the one-click persona buttons. */
async function signInAs(page: Page, userId: string) {
  await page.goto("/sign-in")
  await page.locator(`[data-persona="${userId}"]`).click()
  await page.waitForURL((url) => !url.pathname.startsWith("/sign-in"))
}

async function choose(page: Page, triggerId: string, option: string) {
  await page.locator(`#${triggerId}`).click()
  await page.getByRole("option", { name: option, exact: true }).click()
}

test.beforeEach(async ({ page }) => {
  // Every test starts from fresh sample data.
  await page.goto("/")
  await page.evaluate(() => localStorage.clear())
})

test("visitors can browse and filter without an account @mobile", async ({ page }) => {
  await page.goto("/discover?country=NA")
  await expect(page.getByRole("heading", { name: "Marula Cold Press" })).toBeVisible()
  await expect(page.getByText("1 opportunity")).toBeVisible()

  await page.goto("/discover?q=kelp")
  await expect(page.getByRole("heading", { name: "Tidewater Kelp" })).toBeVisible()

  // Pending and draft listings are never public.
  await page.goto("/discover?q=mobile%20bar")
  await expect(page.getByText("No businesses match these filters")).toBeVisible()
})

test("a business owner creates a listing and an admin approves it", async ({ page }) => {
  await signInAs(page, "u_amara")
  await page.goto("/listings/new")

  await page.locator("#businessName").fill("Namib Dune Coffee")
  await choose(page, "categoryId", "Food & Beverage")
  await choose(page, "stage", "Startup")
  await choose(page, "countryCode", "Namibia")
  await page.locator("#city").fill("Swakopmund")
  await page.locator("#summary").fill("Specialty coffee roastery for desert lodges and coastal cafés.")
  await page
    .locator("#description")
    .fill("We roast single-origin beans in Swakopmund and supply 12 lodges along the coast. Funding buys a larger roaster and a delivery vehicle.")
  await page.getByRole("button", { name: "Continue" }).click()

  await page.getByText("Startup investment", { exact: true }).click()
  await page.getByRole("button", { name: "Continue" }).click()

  await choose(page, "currency", "NAD · Namibian Dollar")
  await page.locator("#required").fill("500000")
  await page.locator("#equityPercent").fill("15")
  await page.locator("#useOfFunds").fill("A 15 kg roaster and a delivery vehicle.")
  await page.locator("#alloc-label-0").fill("Roaster")
  await page.getByRole("button", { name: "Continue" }).click()

  await page.locator('input[type="file"][multiple][accept*="image"]').setInputFiles(path.join(process.cwd(), "public/images/biz/coffee.jpg"))
  await expect(page.getByText("Cover", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Continue" }).click()

  await page.getByText("The information is accurate and I am responsible for it.").click()
  await page.getByRole("button", { name: "Submit for approval" }).click()
  await expect(page.getByRole("heading", { name: "Sent for approval" })).toBeVisible()

  // Not public until approved.
  await page.goto("/discover?q=namib%20dune")
  await expect(page.getByText("No businesses match these filters")).toBeVisible()

  await signInAs(page, "u_admin")
  await page.goto("/admin")
  const card = page.locator("li", { hasText: "Namib Dune Coffee" })
  await card.getByRole("button", { name: "Approve" }).click()
  await expect(page.getByText("Namib Dune Coffee is now live")).toBeVisible()

  await page.goto("/discover?q=namib%20dune")
  await expect(page.getByRole("heading", { name: "Namib Dune Coffee" })).toBeVisible()
})

test("an investor saves and contacts a business, and the owner accepts and replies", async ({ page }) => {
  await signInAs(page, "u_daniel")
  await page.goto("/businesses/vitalink-clinics")
  await page.getByRole("button", { name: "Save this business" }).click()
  await expect(page.getByRole("button", { name: "Saved to your shortlist" })).toBeVisible()

  await page.getByRole("button", { name: "Contact the owner" }).click()
  await page.getByText("Interested in a partnership").click()
  await page.locator("#interest-message").fill("We run clinics in Lagos and would like to explore a partnership.")
  await page.getByRole("button", { name: "Send request" }).click()
  await expect(page.getByText(/Request sent \(Partnership\)/)).toBeVisible()

  // Private documents stay locked until the owner accepts.
  await expect(page.getByText("Locked").first()).toBeVisible()

  await signInAs(page, "u_amara")
  await page.goto("/dashboard/business")
  const request = page.locator("li", { hasText: "Ingrid Sørensen" })
  await request.getByRole("button", { name: "Accept" }).click()
  await request.getByRole("link", { name: "Message" }).click()
  await page.locator("#message-body").fill("Thank you Ingrid, the 2025 accounts are now shared with you.")
  await page.getByRole("button", { name: "Send message" }).click()
  await expect(page.getByRole("paragraph").filter({ hasText: "the 2025 accounts are now shared with you" })).toBeVisible()
})

test("one account can be both a business owner and an investor", async ({ page }) => {
  await signInAs(page, "u_sofia")
  await expect(page).toHaveURL(/dashboard\/business/)
  await page.getByRole("link", { name: "My investments" }).click()
  await expect(page.getByRole("heading", { name: "Saved businesses" })).toBeVisible()
})

test("new members sign up, confirm their email and reach their dashboard @mobile", async ({ page }) => {
  await page.goto("/sign-up")
  await page.getByText("List a business").click()
  await page.locator("#name").fill("Test Founder")
  await choose(page, "country", "Portugal")
  await page.locator("#email").fill(`founder-${Date.now()}@example.com`)
  await page.locator("#password").fill("CorrectHorse9")
  await page.getByText("I agree to the").click()
  await page.getByRole("button", { name: "Create account" }).click()
  await expect(page.getByRole("heading", { name: "Confirm your email" })).toBeVisible()
  await page.getByRole("button", { name: "Open the confirmation link" }).click()
  await expect(page).toHaveURL(/dashboard\/business/)
})

test("signed-out visitors are sent to sign in, and roles are enforced", async ({ page }) => {
  await page.goto("/dashboard/business")
  await expect(page).toHaveURL(/sign-in\?next=%2Fdashboard%2Fbusiness/)

  await signInAs(page, "u_daniel")
  await page.goto("/admin")
  await expect(page.getByText("You don't have access to this page")).toBeVisible()
})
