import { Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { buttonVariants } from "@/components/ui/button";
import { HeroQuickForm } from "@/components/v2/hero-quick-form";
import { HeroScene } from "@/components/v2/hero-scene";
import { siteConfig } from "@/config/site.config";
import { realValue } from "@/config/site.schema";
import { getProjectTypeOptions } from "@/lib/leads/options";
import { seeded } from "@/lib/seeded";
import { cn } from "@/lib/utils";

const { hero, contact, promise, nav } = siteConfig;

const rand = seeded(42);
/** Poussières de lumière : position, taille, durée et décalage pseudo-aléatoires mais stables. */
const MOTES = Array.from({ length: 26 }, () => ({
  x: `${(rand() * 100).toFixed(1)}%`,
  s: `${(2 + rand() * 3.4).toFixed(1)}px`,
  d: `${(14 + rand() * 16).toFixed(1)}s`,
  delay: `${(-rand() * 24).toFixed(1)}s`,
  dx: `${((rand() - 0.5) * 120).toFixed(0)}px`,
  o: (0.35 + rand() * 0.55).toFixed(2),
}));

const TITLE: ReadonlyArray<{ word: string; accent?: boolean }> = [
  { word: "Agrandissez" },
  { word: "votre" },
  { word: "maison" },
  { word: "vers", accent: true },
  { word: "la", accent: true },
  { word: "lumière.", accent: true },
];

export function HomeHero() {
  const phoneDisplay = realValue(contact.phone.display);
  const phoneE164 = realValue(contact.phone.e164);
  const callbackDelay = realValue(promise.callbackDelay);

  return (
    <section className="sv-hero sv-grain" aria-labelledby="hero-title">
      <div className="sv-hero__media">
        {hero.photo ? (
          <Image
            src={hero.photo.src}
            alt={hero.photo.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : (
          <HeroScene className="sv-hero__scene" />
        )}
      </div>
      <div className="sv-hero__veil" />
      <div className="sv-hero__smoke" aria-hidden>
        <i />
        <i />
        <i />
      </div>
      <div className="sv-hero__sweep" aria-hidden />
      <div className="sv-motes" aria-hidden>
        {MOTES.map((mote, index) => (
          <i
            key={index}
            style={
              {
                "--x": mote.x,
                "--s": mote.s,
                "--d": mote.d,
                "--delay": mote.delay,
                "--dx": mote.dx,
                "--o": mote.o,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="sv-hero__content relative z-10 container-page pt-28 pb-24 lg:pt-32 lg:pb-28">
        <div className="max-w-3xl">
          <p
            className="sv-fade-in inline-flex items-center gap-3 text-xs font-semibold tracking-[0.28em] text-sun uppercase"
            style={{ "--delay": "0.1s" } as CSSProperties}
          >
            <span className="h-px w-8 bg-sun" aria-hidden />
            Vérandas &amp; extensions · Provence
          </p>

          <h1
            id="hero-title"
            className="mt-5 max-w-[16ch] font-display text-[clamp(2.6rem,min(6vw,9vh),5.4rem)] leading-[1.02] tracking-[-0.018em] text-ivory"
          >
            {TITLE.map((item, index) => (
              <span
                key={item.word}
                className={cn("sv-word", item.accent && "text-sun italic")}
                style={{ "--w": index } as CSSProperties}
              >
                {item.word}
                {index < TITLE.length - 1 ? " " : ""}
              </span>
            ))}
          </h1>

          <p
            className="sv-fade-in mt-6 max-w-xl text-lg leading-relaxed text-ivory/85 md:text-xl"
            style={{ "--delay": "0.95s" } as CSSProperties}
          >
            Vérandas et extensions de maison sur mesure. Un seul interlocuteur, de l&apos;étude à la
            pose, pour une pièce de vie baignée de soleil.
          </p>

          <div
            className="sv-fade-in mt-7 flex flex-col gap-3 sm:flex-row"
            style={{ "--delay": "1.1s" } as CSSProperties}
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

        <div className="mt-10 max-w-5xl lg:mt-8">
          <HeroQuickForm projectTypes={getProjectTypeOptions()} callbackDelay={callbackDelay} />
        </div>
      </div>

      <span className="sv-scroll-hint" aria-hidden />
    </section>
  );
}
