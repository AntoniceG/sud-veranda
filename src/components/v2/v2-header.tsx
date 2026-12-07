import { Phone } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/v2/logo";
import { TrustBadge } from "@/components/v2/trust-badge";
import { MobileMenu } from "@/components/v2/v2-mobile-menu";
import { siteConfig } from "@/config/site.config";
import { realValue } from "@/config/site.schema";
import { cn } from "@/lib/utils";

const { brand, contact, nav } = siteConfig;

/**
 * En-tête fixe. Avec `overlay` (accueil), il est transparent sur le hero puis devient ivoire
 * dès qu'on défile (timeline de défilement CSS, voir site.css) ; sinon il est ivoire d'emblée.
 * Un fil terracotta court le long de son bord inférieur et avance avec la lecture de la
 * page (vide en haut, plein en bas).
 */
export function V2Header({
  overlay = false,
  quoteHref = nav.quoteHref,
}: {
  overlay?: boolean;
  /** Lien « Étude gratuite » (pages qui présélectionnent le projet). */
  quoteHref?: string;
}) {
  const phoneDisplay = realValue(contact.phone.display);
  const phoneE164 = realValue(contact.phone.e164);
  const phone = phoneDisplay && phoneE164 ? { display: phoneDisplay, e164: phoneE164 } : null;

  return (
    <header className="sv-header" data-overlay={overlay ? "" : undefined}>
      <div className="sv-header__bg" />
      <span className="sv-header__progress" aria-hidden />
      <div className="sv-header__inner container-page">
        <Link href="/" className="sv-header__brand" aria-label={`${brand.name} — accueil`}>
          <Logo variant="clair" priority />
          {overlay ? <Logo variant="sombre" priority decorative /> : null}
        </Link>

        {/* Mobile et tablette : badge de confiance entre le logo et le bouton du menu. */}
        <TrustBadge variant="header" overlay={overlay} className="sv-header__badge" />

        <nav
          aria-label="Navigation principale"
          className="sv-nav hidden items-center gap-8 lg:flex"
        >
          {nav.links.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          {phone ? (
            <a
              href={`tel:${phone.e164}`}
              className="inline-flex items-center gap-2 text-sm font-semibold"
              style={{ color: "inherit" }}
            >
              <Phone size={16} aria-hidden />
              <span className="sv-header__phone-number">{phone.display}</span>
            </a>
          ) : null}
          <Link href={quoteHref} className={cn(buttonVariants({ variant: "primary", size: "sm" }))}>
            {nav.quoteLabel}
          </Link>
        </div>

        <MobileMenu
          links={nav.links}
          quote={{ label: nav.quoteLabel, href: quoteHref }}
          phone={phone}
        />
      </div>
    </header>
  );
}
