import { ArrowDown, ArrowRight, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { JsonLd } from "@/components/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { ArchDoor } from "@/components/v2/arch-door";
import { CarportScene } from "@/components/v2/carport-scene";
import { HomeCta } from "@/components/v2/home-cta";
import { HomeFaq } from "@/components/v2/home-faq";
import { HomeMethode } from "@/components/v2/home-methode";
import { InlineCta } from "@/components/v2/inline-cta";
import { PhotoImage } from "@/components/v2/photo-image";
import { PhotoStates } from "@/components/v2/photo-states";
import { RoomGallery } from "@/components/v2/room-gallery";
import { ScrollSequence } from "@/components/v2/scroll-sequence";
import { V2PageShell } from "@/components/v2/v2-page-shell";
import { siteConfig } from "@/config/site.config";
import { realValue } from "@/config/site.schema";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { showPlaceholders } from "@/lib/v2/placeholders";
import { REALISATIONS } from "@/lib/v2/realisations";
import { savoirFaireBySlug } from "@/lib/v2/savoir-faire";
import { BUILD_SEQUENCE, PERGOLA_SEQUENCE, SEASONS_SCENE } from "@/lib/v2/scenes";

const { services, nav, contact } = siteConfig;

/** La mise en scène photo propre à chaque page, et ce qui vient éventuellement après les atouts. */
const SIGNATURES: Record<string, { signature: ReactNode; flush?: boolean; after?: ReactNode }> = {
  "extensions-bois": { signature: <ScrollSequence sequence={BUILD_SEQUENCE} />, flush: true },
  "verandas-aluminium": { signature: <PhotoStates scene={SEASONS_SCENE} /> },
  "pergolas-carports": {
    signature: <ScrollSequence sequence={PERGOLA_SEQUENCE} />,
    flush: true,
    after: <CarportScene />,
  },
};

/** Savoir-faire de la config par son slug (une page par savoir-faire : `/<slug>`). */
function serviceBySlug(slug: string) {
  const service = services.find((candidate) => candidate.slug === slug);
  if (!service) throw new Error(`Savoir-faire inconnu dans site.config.ts : ${slug}`);
  return service;
}

/**
 * Métadonnées d'une page de savoir-faire. Jamais indexée, et absente du plan du site, tant que ses
 * textes ne sont pas validés par le client (retirer `noindex` et l'ajouter à sitemap.ts ensuite).
 */
export function servicePageMetadata(slug: string): Metadata {
  const service = serviceBySlug(slug);
  return pageMetadata({
    title: `${service.title} — ${service.kicker}`,
    description: savoirFaireBySlug(slug).metaDescription,
    path: `/${service.slug}`,
    noindex: true,
  });
}

const delay = (seconds: number) => ({ "--delay": `${seconds}s` }) as CSSProperties;
const index = (value: number) => ({ "--i": value }) as CSSProperties;

/**
 * Page d'un savoir-faire : grande photo en mouvement, présentation en arche qui s'ouvre, animation
 * propre au savoir-faire, atouts, galerie, étapes, questions, appel final et autres savoir-faire. Deux appels discrets (InlineCta)
 * suivent l'animation et les étapes.
 * Les textes sont dans src/lib/v2/savoir-faire.ts, la photo d'ouverture dans site.config.ts.
 */
export function ServicePage({ slug }: { slug: string }) {
  const service = serviceBySlug(slug);
  const content = savoirFaireBySlug(slug);
  const { signature, flush, after } = SIGNATURES[slug]!;
  const phoneDisplay = realValue(contact.phone.display);
  const phoneE164 = realValue(contact.phone.e164);
  const quoteHref = `${nav.quoteHref}?projet=${service.slug}`;
  const photos = content.gallery.photos.flatMap((photo) =>
    REALISATIONS.filter((item) => item.slug === photo && (!item.demo || showPlaceholders)),
  );
  const others = services.filter((candidate) => candidate.slug !== slug);

  return (
    <V2PageShell overlayHeader quoteHref={quoteHref}>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Accueil", path: "/" },
            { name: service.title, path: `/${service.slug}` },
          ]),
          faqJsonLd(content.faq.items),
        ]}
      />

      <section className="sv-sf-hero sv-grain" aria-labelledby="service-title">
        <div className="sv-sf-hero__media" aria-hidden>
          <PhotoImage
            slug={service.photo.slug}
            alt=""
            widths={[960, 1280]}
            sizes="(max-width: 767px) 200vw, 100vw"
            objectPosition={service.photo.objectPosition}
            priority
          />
        </div>
        <div className="relative z-10 container-page pt-32 pb-24 text-center md:pb-24 md:text-left">
          <p
            className="sv-fade-in text-[0.72rem] font-semibold tracking-[0.24em] text-sun uppercase"
            style={delay(0.15)}
          >
            {service.kicker} · {siteConfig.area.region}
          </p>
          <h1
            id="service-title"
            className="sv-hero__title sv-fade-in mx-auto mt-5 max-w-4xl font-display text-[clamp(2rem,9.4vw,2.9rem)] leading-[1.08] font-bold tracking-[-0.02em] text-ivory md:mx-0 md:text-[clamp(2.4rem,4.6vw,4.1rem)]"
            style={delay(0.3)}
          >
            <span className="block">{content.hero.line1}</span>{" "}
            <span className="block text-sun">{content.hero.line2}</span>
          </h1>
          <p
            className="sv-fade-in mx-auto mt-6 max-w-xl text-[1.05rem] leading-relaxed text-ivory/90 md:mx-0 md:text-lg"
            style={delay(0.5)}
          >
            {service.intro}
          </p>
          <ul
            className="mt-7 flex flex-wrap justify-center gap-2 md:justify-start"
            aria-label="Caractéristiques"
          >
            {service.highlights.map((highlight, i) => (
              <li
                key={highlight}
                className="sv-service__chip sv-fade-in"
                style={delay(0.65 + i * 0.1)}
              >
                {highlight}
              </li>
            ))}
          </ul>
          <div
            className="sv-fade-in mt-9 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start"
            style={delay(1.05)}
          >
            <Link
              href={quoteHref}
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
        <a href="#presentation" className="sv-sf-hero__cue">
          <ArrowDown size={18} aria-hidden />
          <span className="sr-only">Découvrir la page</span>
        </a>
      </section>

      <section id="presentation" className="bg-ivory py-24 md:py-36" aria-labelledby="intro-title">
        <div className="container-page grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <ArchDoor className="sv-parallax mx-auto aspect-[4/5] w-full max-w-[26rem] lg:col-span-5">
            <PhotoImage
              slug={content.intro.photo.slug}
              alt={content.intro.photo.alt}
              widths={[480, 960, 1280]}
              sizes="(min-width: 1024px) 40rem, 90vw"
              objectPosition={content.intro.photo.objectPosition}
            />
          </ArchDoor>
          <div className="text-center lg:col-span-7 lg:text-left">
            <p className="reveal eyebrow">{content.intro.eyebrow}</p>
            <h2 id="intro-title" className="reveal mt-5 section-title" style={index(1)}>
              {content.intro.title.debut} <em>{content.intro.title.fin}</em>
            </h2>
            {content.intro.paragraphs.map((paragraph, i) => (
              <p
                key={paragraph}
                className="reveal mx-auto mt-6 max-w-xl leading-[1.85] text-olive/80 lg:mx-0"
                style={index(i + 2)}
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      {signature}
      <InlineCta
        text="Et chez vous ?"
        href={quoteHref}
        // Une séquence au défilement n'a pas de marge basse : le bouton ne peut pas y remonter.
        className={cn("bg-stone", flush ? "pt-10" : "-mt-10 md:-mt-14")}
      />

      <section className="bg-ivory py-24 md:py-32" aria-labelledby="atouts-title">
        <div className="container-page">
          <div className="reveal mx-auto max-w-3xl text-center">
            <p className="eyebrow eyebrow-centered">Atouts et options</p>
            <h2 id="atouts-title" className="mt-5 section-title">
              {content.atouts.title.debut} <em>{content.atouts.title.fin}</em>
            </h2>
          </div>
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {content.atouts.items.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="sv-atout reveal" style={index(i % 3)}>
                <div className="sv-card h-full p-7">
                  <span className="sv-atout__icon" aria-hidden>
                    <Icon size={22} strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-5 font-display text-[1.15rem] font-bold text-olive">{title}</h3>
                  <p className="mt-3 leading-[1.7] text-olive-soft">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {after}

      {photos.length > 0 ? (
        <section className="bg-ivory pb-24 md:pb-32" aria-labelledby="galerie-title">
          <div className="container-page">
            <div className="reveal mx-auto max-w-2xl text-center">
              <p className="eyebrow eyebrow-centered">En images</p>
              <h2 id="galerie-title" className="mt-5 section-title">
                {content.gallery.title.debut} <em>{content.gallery.title.fin}</em>
              </h2>
            </div>
          </div>
          <div className="mt-8">
            <RoomGallery items={photos} filter={false} />
          </div>
          {photos.some((item) => item.demo) ? (
            <p className="container-page mt-4 text-center text-[0.8rem] text-olive-soft">
              Photos d&apos;ambiance : celles de vos chantiers prendront leur place.
            </p>
          ) : null}
        </section>
      ) : null}

      <HomeMethode steps={content.methode} />
      <InlineCta
        text="La première étape est gratuite."
        href={quoteHref}
        withPhone
        className="-mt-10 bg-ivory md:-mt-14"
      />

      <HomeFaq
        items={content.faq.items}
        eyebrow={`${content.faq.items.length} questions fréquentes`}
        title={
          <>
            {content.faq.title.debut} <em>{content.faq.title.fin}</em>
          </>
        }
        intro="Les réponses aux questions à se poser avant de lancer le projet."
      />

      <HomeCta
        href={quoteHref}
        title={
          <>
            {content.cta.debut} <em>{content.cta.fin}</em>
          </>
        }
      />

      <section
        className="border-t border-line bg-ivory py-20 md:py-24"
        aria-labelledby="autres-title"
      >
        <div className="container-page">
          <h2
            id="autres-title"
            className="reveal eyebrow eyebrow-centered w-full justify-center text-center"
          >
            Nos autres savoir-faire
          </h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {others.map((other, i) => (
              <li key={other.slug} className="reveal" style={index(i)}>
                <Link href={`/${other.slug}`} className="sv-next">
                  <PhotoImage
                    slug={other.photo.slug}
                    alt=""
                    widths={[480, 960, 1280]}
                    sizes="(min-width: 768px) 38rem, 100vw"
                    objectPosition={other.photo.objectPosition}
                  />
                  <span className="sv-next__body">
                    <span className="block text-[0.68rem] font-semibold tracking-[0.2em] text-sun uppercase">
                      {other.kicker}
                    </span>
                    <span className="mt-2 flex items-center justify-between gap-4 font-display text-[1.35rem] leading-tight font-bold">
                      {other.title}
                      <ArrowRight size={20} aria-hidden className="sv-next__arrow" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </V2PageShell>
  );
}
