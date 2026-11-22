import { Phone } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { buttonVariants } from "@/components/ui/button";
import { HeroFront, HeroPhoto } from "@/components/v2/hero-photo";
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
      <HeroFront />

      <div className="relative z-10 container-page pt-[58svh] pb-28 md:pt-32 md:pb-44">
        <div className="max-w-xl">
          <p
            className="sv-fade-in inline-flex items-center gap-3 text-[0.72rem] font-semibold tracking-[0.26em] text-sun uppercase"
            style={{ "--delay": "0.15s" } as CSSProperties}
          >
            <span className="h-px w-8 bg-sun" aria-hidden />
            Vérandas &amp; extensions · Provence
          </p>

          <h1
            id="hero-title"
            className="sv-hero__title sv-fade-in mt-6 font-display text-[clamp(2.6rem,5.2vw,4.7rem)] leading-[1.04] font-medium tracking-[-0.02em] text-ivory"
            style={{ "--delay": "0.3s" } as CSSProperties}
          >
            Agrandissez votre maison <span className="text-sun">vers la lumière.</span>
          </h1>

          <p
            className="sv-fade-in mt-6 max-w-xl text-[1.05rem] leading-relaxed text-ivory/90 md:text-lg"
            style={{ "--delay": "0.5s" } as CSSProperties}
          >
            Vérandas et extensions de maison sur mesure, fabriquées en France. Un seul
            interlocuteur, de l&apos;étude à la pose.
          </p>

          <div
            className="sv-fade-in mt-9 flex flex-col gap-3 sm:flex-row"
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
      </div>
    </section>
  );
}
