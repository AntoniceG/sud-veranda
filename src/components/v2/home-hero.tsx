import { Phone } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { buttonVariants } from "@/components/ui/button";
import { HeroPhoto } from "@/components/v2/hero-photo";
import { TrustBadge } from "@/components/v2/trust-badge";
import { siteConfig } from "@/config/site.config";
import { realValue } from "@/config/site.schema";
import { cn } from "@/lib/utils";

const { contact, nav } = siteConfig;

/**
 * Hero : photo plein cadre (arbres qui bougent), voile fumé léger, titre et deux boutons.
 * Aucune barre de formulaire : le devis s'ouvre sur sa propre page.
 */
export function HomeHero() {
  const phoneDisplay = realValue(contact.phone.display);
  const phoneE164 = realValue(contact.phone.e164);

  return (
    <section className="sv-hero sv-grain" aria-labelledby="hero-title">
      <HeroPhoto />
      <div className="sv-hero__veil" aria-hidden />

      <div className="relative z-10 container-page pb-28 md:pt-32 md:pb-28">
        {/* Centré sur mobile, aligné à gauche dès la tablette. */}
        <div className="mx-auto max-w-xl text-center md:mx-0 md:max-w-3xl md:text-left">
          {/*
            Mobile : le titre, gros, occupe tout le premier écran (collé en bas, au-dessus de la barre
            d'actions) ; le texte et les boutons dessous n'apparaissent qu'en défilant.
          */}
          <div className="flex min-h-[calc(100svh-3rem)] flex-col items-center justify-end pb-10 md:block md:min-h-0 md:pb-0">
            <p
              className="sv-fade-in inline-flex items-center gap-3 text-[0.7rem] font-semibold tracking-[0.2em] text-sun uppercase md:text-[0.72rem] md:tracking-[0.26em]"
              style={{ "--delay": "0.15s" } as CSSProperties}
            >
              <span className="hidden h-px w-8 bg-sun md:block" aria-hidden />
              Vérandas &amp; extensions · Provence
            </p>

            <h1
              id="hero-title"
              className="sv-hero__title sv-fade-in mt-5 font-display text-[clamp(2.4rem,13.6vw,3.2rem)] leading-[1.04] font-bold tracking-[-0.02em] text-ivory md:mt-6 md:text-[clamp(2.6rem,5.2vw,4.7rem)]"
              style={{ "--delay": "0.3s" } as CSSProperties}
            >
              <span className="block">La liberté</span>
              <span className="block text-sun">par l&apos;extension.</span>
            </h1>
          </div>

          <p
            className="sv-fade-in mx-auto mt-6 max-w-xl text-[1.05rem] leading-relaxed text-ivory/90 md:mx-0 md:text-lg"
            style={{ "--delay": "0.5s" } as CSSProperties}
          >
            Vérandas et extensions de maison sur mesure, fabriquées en France. Un seul
            interlocuteur, de l&apos;étude à la pose.
          </p>

          <div
            className="sv-fade-in mt-9 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start"
            style={{ "--delay": "0.7s" } as CSSProperties}
          >
            <Link
              href={nav.quoteHref}
              className={cn(buttonVariants({ variant: "primary", size: "lg" }))}
            >
              {nav.quoteLabel}
            </Link>
            {phoneDisplay && phoneE164 ? (
              <a
                href={`tel:${phoneE164}`}
                className={cn(buttonVariants({ variant: "ghost", size: "lg" }))}
              >
                <Phone aria-hidden /> {phoneDisplay}
              </a>
            ) : null}
          </div>
        </div>

        {/* Grand écran : badge de confiance en bas à droite (sur mobile, il est dans l'en-tête). */}
        <TrustBadge
          variant="hero"
          className="sv-fade-in absolute right-8 bottom-28"
          style={{ "--delay": "0.9s" } as CSSProperties}
        />
      </div>
    </section>
  );
}
