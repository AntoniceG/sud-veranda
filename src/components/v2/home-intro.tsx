import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PhotoImage } from "@/components/v2/photo-image";
import { SectionOrnament } from "@/components/v2/section-ornament";
import { siteConfig } from "@/config/site.config";
import { cn } from "@/lib/utils";

const { nav, area } = siteConfig;

const POINTS = [
  "Étude à domicile gratuite, avec conseils d'orientation et de vitrage",
  "Fabrication sur mesure dans des ateliers français",
  "Démarches administratives prises en charge",
  "Une équipe unique, du premier rendez-vous à la pose",
];

/**
 * « Notre métier » : un propos éditorial, quatre engagements, une photo dans une arche. La photo
 * s'ouvre à l'arrivée dans la section, comme une porte vitrée (voir `.sv-arch--open`).
 */
export function HomeIntro() {
  return (
    <section className="relative bg-stone py-24 md:py-36" aria-labelledby="intro-title">
      <SectionOrnament />
      <div className="container-page grid items-center gap-16 lg:grid-cols-12 lg:gap-20">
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
            className="reveal mt-8 max-w-2xl text-[1.05rem] leading-[1.8] text-olive/80"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            Sud Véranda conçoit et installe vérandas et extensions de maison en {area.region}.
            Chaque projet part de votre maison, de son orientation et de votre façon d&apos;y vivre
            : nous étudions la lumière, la chaleur et les lignes de la bâtisse avant de tracer le
            premier plan.
          </p>

          <ul className="mt-10 max-w-2xl divide-y divide-line border-y border-line">
            {POINTS.map((point, index) => (
              <li
                key={point}
                className="reveal flex gap-4 py-4 text-[0.97rem] leading-snug text-olive"
                style={{ "--i": index + 2 } as React.CSSProperties}
              >
                <span aria-hidden className="mt-[0.5rem] size-1.5 shrink-0 rotate-45 bg-sun" />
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
          <div className="sv-arch sv-arch--open sv-parallax mx-auto aspect-[4/5] max-w-md bg-ivory">
            <PhotoImage
              slug="veranda-lumiere"
              alt="Angle vitré d'une véranda bronze sur façade en pierre, séjour baigné de lumière"
              widths={[480, 960]}
              sizes="(min-width: 1024px) 28rem, 90vw"
              objectPosition="40% 50%"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
