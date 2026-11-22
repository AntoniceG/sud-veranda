import { Phone } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site.config";
import { realValue } from "@/config/site.schema";
import { cn } from "@/lib/utils";

const { contact, nav, promise } = siteConfig;

/** Appel à l'action final : un grand soleil aux arcs lents, le devis et le téléphone. */
export function HomeCta() {
  const phoneDisplay = realValue(contact.phone.display);
  const phoneE164 = realValue(contact.phone.e164);
  const callbackDelay = realValue(promise.callbackDelay);

  return (
    <section className="sv-cta sv-grain py-24 md:py-32" aria-labelledby="cta-title">
      <svg className="sv-cta__sun" viewBox="0 0 800 800" aria-hidden>
        <g fill="none" stroke="#E4B342" strokeLinecap="round">
          <circle
            cx="400"
            cy="400"
            r="150"
            strokeWidth="3"
            strokeDasharray="620 322"
            strokeOpacity=".9"
          />
        </g>
        <g fill="none" stroke="#E4B342" strokeLinecap="round">
          <circle
            cx="400"
            cy="400"
            r="215"
            strokeWidth="2.5"
            strokeDasharray="860 490"
            strokeOpacity=".65"
          />
        </g>
        <g fill="none" stroke="#E4B342" strokeLinecap="round">
          <circle
            cx="400"
            cy="400"
            r="280"
            strokeWidth="2"
            strokeDasharray="1100 660"
            strokeOpacity=".4"
          />
        </g>
      </svg>

      <div className="relative container-page">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-3 text-xs font-semibold tracking-[0.26em] text-sun uppercase">
            <span className="h-px w-8 bg-sun" aria-hidden />
            Devis gratuit
          </p>
          <h2
            id="cta-title"
            className="reveal mt-6 font-display text-[clamp(2.2rem,5vw,4.2rem)] leading-[1.05] tracking-[-0.012em] text-ivory"
          >
            Et si votre pièce préférée <em className="text-sun">était encore à dessiner ?</em>
          </h2>
          <p
            className="reveal mt-6 max-w-xl text-lg leading-relaxed text-ivory/80"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            Parlez-nous de votre maison et de vos envies.{" "}
            {callbackDelay ? `Nous vous rappelons ${callbackDelay} ` : "Nous vous rappelons "}
            pour fixer l&apos;étude à domicile, gratuite et sans engagement.
          </p>
          <div
            className="reveal mt-9 flex flex-col gap-3 sm:flex-row"
            style={{ "--i": 2 } as React.CSSProperties}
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
