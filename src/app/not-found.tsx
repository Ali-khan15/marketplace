import Link from "next/link"
import { LogoMark } from "@/components/brand/logo"
import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-ink px-6 text-center text-ivory">
      <LogoMark className="size-12" />
      <p className="eyebrow !text-gold">Page not found</p>
      <h1 className="font-display text-5xl sm:text-6xl">This page has moved on</h1>
      <p className="max-w-md text-ivory/70">The opportunity you&rsquo;re looking for may have closed, or the address is mistyped.</p>
      <div className="flex gap-3">
        <Link href="/" className={buttonVariants({ variant: "gold", size: "lg" })}>Go home</Link>
        <Link href="/discover" className={buttonVariants({ variant: "outline-light", size: "lg" })}>Discover businesses</Link>
      </div>
    </main>
  )
}
