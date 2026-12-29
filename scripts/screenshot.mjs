// Dev tool: captures full-page screenshots of routes at desktop and mobile widths.
// Usage: node scripts/screenshot.mjs <outDir> [--as=<userId>] /path1 /path2 ...
import { chromium } from "@playwright/test"
import { mkdirSync } from "node:fs"
import { join } from "node:path"

const BASE = process.env.BASE_URL ?? "http://localhost:3000"
const args = process.argv.slice(2)
const outDir = args.shift()
const asArg = args.find((a) => a.startsWith("--as="))
const widthArg = args.find((a) => a.startsWith("--widths="))
const paths = args.filter((a) => !a.startsWith("--"))
const persona = asArg?.slice(5)
const widths = widthArg ? widthArg.slice(9).split(",").map(Number) : [1440, 390]

mkdirSync(outDir, { recursive: true })
const browser = await chromium.launch()

for (const width of widths) {
  const context = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  page.on("pageerror", (err) => console.error(`[pageerror ${width}]`, err.message))
  page.on("console", (msg) => msg.type() === "error" && console.error(`[console ${width}]`, msg.text().slice(0, 300)))

  if (persona) {
    await page.goto(`${BASE}/sign-in`, { waitUntil: "networkidle" })
    await page.locator(`[data-persona="${persona}"]`).click()
    await page.waitForURL((url) => !url.pathname.startsWith("/sign-in"), { timeout: 15000 })
  }

  for (const path of paths) {
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" })
    await page.waitForTimeout(800)
    // Scroll through the page so lazy-loaded images load before the capture.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y)
        await new Promise((r) => setTimeout(r, 60))
      }
      window.scrollTo(0, 0)
    })
    await page.waitForTimeout(700)
    const name = `${path.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "home"}-${width}.png`
    await page.screenshot({ path: join(outDir, name), fullPage: true })
    console.log("saved", name)
  }
  await context.close()
}
await browser.close()
