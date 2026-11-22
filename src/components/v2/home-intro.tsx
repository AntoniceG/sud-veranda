import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { RealisationArt } from "@/components/v2/realisation-art";
import { siteConfig } from "@/config/site.config";
import { cn } from "@/lib/utils";

const { nav, area } = siteConfig;

const POINTS = [
  "Étude à domicile gratuite, avec conseils d'orientation et de vitrage",
  "Fabrication sur mesure dans des ateliers français",
  "Démarches administratives prises en charge",
  "Une équipe unique, du premier rendez-vous à la pose",
];

/** Présentation de l'entreprise : un propos éditorial, quatre engagements, une arche sur la lumière. */
export function HomeIntro() {
  return (
    <section className="overflow-hidden bg-ivory py-24 md:py-32" aria-labelledby="intro-title">
      <div className="container-page grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <p className="reveal eyebrow">Notre métier</p>
          <h2
            id="intro-title"
            className="reveal mt-5 section-title"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            Une véranda ne s&apos;achète pas, <em>elle se dessine.</em>
          </h2>
          <p
            className="reveal mt-7 max-w-2xl text-lg leading-relaxed text-olive/85"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            Sud Véranda conçoit et installe vérandas et extensions de maison en {area.region}.
            Chaque projet part de votre maison, de son orientation et de votre façon d&apos;y vivre
            : nous étudions la lumière, la chaleur et les lignes de la bâtisse avant de tracer le
            premier plan.
          </p>

          <ul className="mt-9 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {POINTS.map((point, index) => (
              <li
                key={point}
                className="reveal flex gap-3 text-[0.97rem] leading-snug text-olive"
                style={{ "--i": index + 2 } as React.CSSProperties}
              >
                <span aria-hidden className="mt-[0.45rem] size-2 shrink-0 rotate-45 bg-sun" />
                {point}
              </li>
            ))}
          </ul>

          <div className="reveal mt-10" style={{ "--i": 3 } as React.CSSProperties}>
            <Link
              href={nav.quoteHref}
              className={cn(buttonVariants({ variant: "primary", size: "lg" }))}
            >
              Démarrer mon projet <ArrowRight aria-hidden />
            </Link>
          </div>
        </div>

        <div className="reveal-fade lg:col-span-5">
          <div className="sv-halo mx-auto max-w-md">
            <div className="sv-arch aspect-[4/5] bg-stone">
              <RealisationArt kind="veranda-alu" tone="or" id="intro" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
