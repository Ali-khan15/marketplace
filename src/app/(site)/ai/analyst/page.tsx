import type { Metadata } from "next"
import { BrowserOnly } from "@/components/shared/browser-only"
import { AiAnalystPreview } from "@/modules/ai/components/ai-analyst-preview"

export const metadata: Metadata = { title: "AI Investor Analyst" }

export default function Page() {
  return (
    <BrowserOnly fallback={<div className="h-[900px] bg-ink" />}>
      <AiAnalystPreview />
    </BrowserOnly>
  )
}
