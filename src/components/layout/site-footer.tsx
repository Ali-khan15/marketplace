import Link from "next/link"
import { LogoMark } from "@/components/brand/logo"
import { footerNav, siteConfig } from "@/config/site"

export function SiteFooter() {
  return (
    <footer className="bg-ink text-ivory/75">
      <div className="container-page pt-20 pb-10">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="max-w-xs space-y-5">
            <Link href="/" className="inline-flex items-center gap-2.5 text-ivory">
              <LogoMark />
              <span className="font-display text-3xl leading-none">Publically</span>
            </Link>
            <p className="font-display text-xl leading-snug text-ivory/90">{siteConfig.tagline}</p>
            <p className="text-sm leading-relaxed">
              A global marketplace for business opportunities. Open in every country from day one.
            </p>
          </div>
          {footerNav.map((group) => (
            <div key={group.title}>
              <p className="mb-4 text-xs font-medium tracking-[0.18em] text-gold uppercase">{group.title}</p>
              <ul className="space-y-2.5 text-sm">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="transition-colors hover:text-ivory">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-16 h-px bg-white/10" />
        <div className="mt-8 flex flex-col gap-4 text-xs leading-relaxed md:flex-row md:items-start md:justify-between">
          <p className="max-w-3xl">
            {siteConfig.moneyDisclaimer} Information on listings is provided by business owners, who are responsible for
            its accuracy. Nothing on Publically is financial advice.
          </p>
          <p className="shrink-0">© Publically. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
