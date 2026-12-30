import type { Metadata } from "next"
import { BrowserOnly } from "@/components/shared/browser-only"
import { PageHero } from "@/components/shared/page-hero"
import { AiAssistantPreview } from "@/modules/ai/components/ai-assistant-preview"

export const metadata: Metadata = { title: "AI Business Assistant" }

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="AI Business Assistant · Phase 3 preview"
        title="Investment-ready in an afternoon"
        description="Profiles, pitch decks, projections, equity scenarios and business plans you can edit. The equity calculator works today."
      />
      <BrowserOnly fallback={<div className="container-page h-[600px] py-12" />}>
        <AiAssistantPreview />
      </BrowserOnly>
    </>
  )
}
