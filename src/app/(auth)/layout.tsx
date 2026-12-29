import Image from "next/image"
import { Logo } from "@/components/brand/logo"
import { BrowserOnly } from "@/components/shared/browser-only"
import { DemoPanel } from "@/components/layout/demo-panel"

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <main id="main" className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          {children}
        </main>
        <p className="text-xs text-muted-foreground">
          Protected by email verification and rate limiting. We never share your contact details without your permission.
        </p>
      </div>
      <aside className="relative hidden overflow-hidden bg-ink lg:block">
        <Image src="/images/site/suit.jpg" alt="" fill priority sizes="50vw" className="object-cover opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/10" />
        <figure className="absolute inset-x-0 bottom-0 space-y-6 p-14 text-ivory">
          <span aria-hidden="true" className="block font-display text-7xl leading-none text-gold">&ldquo;</span>
          <blockquote className="max-w-lg font-display text-4xl leading-tight">
            Good businesses deserve good investors. We built Publically so every founder can meet theirs.
          </blockquote>
          <figcaption className="text-sm tracking-[0.16em] text-ivory/60 uppercase">The Publically team</figcaption>
        </figure>
      </aside>
      <BrowserOnly>
        <DemoPanel />
      </BrowserOnly>
    </div>
  )
}
