import { Phone } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { V2Footer } from "@/components/v2/v2-footer";
import { MobileBar } from "@/components/v2/mobile-bar";
import { V2Header } from "@/components/v2/v2-header";
import { siteConfig } from "@/config/site.config";
import { realValue } from "@/config/site.schema";
import { cn } from "@/lib/utils";

interface PageShellProps {
  children: ReactNode;
  /** En-tête transparent sur un hero plein écran (accueil et savoir-faire). */
  overlayHeader?: boolean;
  /** Masque la barre d'actions fixe du mobile (pages où elle serait redondante). */
  hideMobileBar?: boolean;
  /** Lien « Étude gratuite » de l'en-tête, du menu et de la barre mobile (pages qui présélectionnent le projet). */
  quoteHref?: string;
}

/** Coque commune : lien d'évitement, en-tête, contenu, pied de page, barre d'actions mobile. */
export function V2PageShell({
  children,
  overlayHeader = false,
  hideMobileBar = false,
  quoteHref = siteConfig.nav.quoteHref,
}: PageShellProps) {
  const phoneE164 = realValue(siteConfig.contact.phone.e164);
  const { nav } = siteConfig;

  return (
    <>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded focus:bg-terracotta focus:px-4 focus:py-2 focus:text-ivory"
      >
        Aller au contenu
      </a>
      <V2Header overlay={overlayHeader} quoteHref={quoteHref} />
      <main id="contenu">{children}</main>
      <V2Footer />
      {hideMobileBar ? null : (
        <MobileBar>
          {phoneE164 ? (
            <a
              href={`tel:${phoneE164}`}
              className={cn(buttonVariants({ variant: "secondary", size: "md" }))}
            >
              <Phone aria-hidden /> {nav.callLabel}
            </a>
          ) : (
            <span />
          )}
          <Link href={quoteHref} className={cn(buttonVariants({ variant: "primary", size: "md" }))}>
            {nav.quoteLabel}
          </Link>
        </MobileBar>
      )}
    </>
  );
}
