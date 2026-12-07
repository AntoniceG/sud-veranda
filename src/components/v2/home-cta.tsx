import { Phone } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { CtaArcs } from "@/components/v2/cta-arcs";
import { siteConfig } from "@/config/site.config";
import { realValue } from "@/config/site.schema";
import { cn } from "@/lib/utils";

const { contact, nav, promise } = siteConfig;

/**
 * Appel à l'action final : clair et aéré, avec de grands arcs dorés très discrets derrière le texte. Les
 * arcs se tracent quand ils arrivent à l'écran (cta-arcs.tsx).
 */
export function HomeCta({
  href = nav.quoteHref,
  title = (
    <>
      Et si votre pièce préférée <em>était encore à dessiner ?</em>
    </>
  ),
}: {
  href?: string;
  title?: ReactNode;
}) {
  const phoneDisplay = realValue(contact.phone.display);
  const phoneE164 = realValue(contact.phone.e164);
  const callbackDelay = realValue(promise.callbackDelay);

  return (
    <section className="sv-cta bg-ivory py-28 md:py-40" aria-labelledby="cta-title">
      <CtaArcs />

      <div className="relative container-page">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow eyebrow-centered">Étude gratuite</p>
          <h2
            id="cta-title"
            className="reveal mt-6 section-title text-[clamp(2.2rem,4.8vw,3.8rem)]"
          >
            {title}
          </h2>
          <p
            className="reveal mx-auto mt-7 max-w-xl text-[1.05rem] leading-[1.8] text-olive/80"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            Parlez-nous de votre maison et de vos envies.{" "}
            {callbackDelay ? `Nous vous rappelons ${callbackDelay} ` : "Nous vous rappelons "}
            pour fixer l&apos;étude à domicile, gratuite et sans engagement.
          </p>
          <div
            className="reveal mt-10 flex flex-col justify-center gap-3 sm:flex-row"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            <Link href={href} className={cn(buttonVariants({ variant: "primary", size: "lg" }))}>
              {nav.quoteLabel}
            </Link>
            {phoneDisplay && phoneE164 ? (
              <a
                href={`tel:${phoneE164}`}
                className={cn(buttonVariants({ variant: "secondary", size: "lg" }))}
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
