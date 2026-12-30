import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { PageHero } from "@/components/shared/page-hero"
import { LEGAL_DOCUMENTS } from "@/content/legal"
import { cn } from "@/lib/utils"

type Slug = keyof typeof LEGAL_DOCUMENTS
const isSlug = (value: string): value is Slug => value in LEGAL_DOCUMENTS

export function generateStaticParams() {
  return Object.keys(LEGAL_DOCUMENTS).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">): Promise<Metadata> {
  const { slug } = await params
  return isSlug(slug) ? { title: LEGAL_DOCUMENTS[slug].title } : {}
}

export default async function LegalPage({ params }: PageProps<"/legal/[slug]">) {
  const { slug } = await params
  if (!isSlug(slug)) notFound()
  const doc = LEGAL_DOCUMENTS[slug]

  return (
    <>
      <PageHero eyebrow="Legal" title={doc.title} description={doc.summary} />
      <section className="py-16">
        <div className="container-page grid gap-12 lg:grid-cols-[220px_1fr]">
          <nav aria-label="Legal documents" className="flex gap-2 lg:flex-col">
            {(Object.keys(LEGAL_DOCUMENTS) as Slug[]).map((key) => (
              <Link
                key={key}
                href={`/legal/${key}`}
                aria-current={key === slug ? "page" : undefined}
                className={cn("rounded-lg px-3 py-2 text-sm", key === slug ? "bg-ink text-ivory" : "text-muted-foreground hover:bg-sand hover:text-ink")}
              >
                {LEGAL_DOCUMENTS[key].title}
              </Link>
            ))}
          </nav>
          <article className="max-w-3xl space-y-10">
            <p className="rounded-xl border border-warning/30 bg-warning-soft px-5 py-4 text-sm text-warning">
              Draft for the MVP. Final wording requires jurisdiction-specific legal advice before launch.
            </p>
            {doc.sections.map((section, index) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="font-display text-3xl text-ink">
                  <span className="mr-3 text-gold">{index + 1}.</span>
                  {section.heading}
                </h2>
                <p className="text-[1.05rem] leading-relaxed text-ink/80">{section.body}</p>
              </section>
            ))}
          </article>
        </div>
      </section>
    </>
  )
}
