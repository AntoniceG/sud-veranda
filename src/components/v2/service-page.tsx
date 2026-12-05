import type { Metadata } from "next";
import { Phone } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PhotoImage } from "@/components/v2/photo-image";
import { V2PageShell } from "@/components/v2/v2-page-shell";
import { siteConfig } from "@/config/site.config";
import { realValue } from "@/config/site.schema";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

/** Savoir-faire de la config par son slug (une page par savoir-faire : `/<slug>`). */
function serviceBySlug(slug: string) {
  const service = siteConfig.services.find((candidate) => candidate.slug === slug);
  if (!service) throw new Error(`Savoir-faire inconnu dans site.config.ts : ${slug}`);
  return service;
}

/**
 * Métadonnées d'une page de savoir-faire. Page provisoire : jamais indexée, et absente du plan du
 * site, tant que son contenu n'est pas rédigé (retirer `noindex` et l'ajouter à sitemap.ts ensuite).
 */
export function servicePageMetadata(slug: string): Metadata {
  const service = serviceBySlug(slug);
  return pageMetadata({
    title: `${service.title} — ${service.kicker}`,
    description: service.intro,
    path: `/${service.slug}`,
    noindex: true,
  });
}

/**
 * Page provisoire d'un savoir-faire : la photo et le texte de sa carte sur l'accueil, puis une invitation
 * à demander l'étude gratuite en attendant le contenu détaillé.
 */
export function ServicePage({ slug }: { slug: string }) {
  const service = serviceBySlug(slug);
  const { nav, contact } = siteConfig;
  const phoneDisplay = realValue(contact.phone.display);
  const phoneE164 = realValue(contact.phone.e164);

  return (
    <V2PageShell>
      <section className="sv-service-hero" aria-labelledby="service-title">
        <div className="sv-service-hero__photo" aria-hidden>
          <PhotoImage
            slug={service.photo.slug}
            alt=""
            widths={[960, 1280]}
            sizes="100vw"
            objectPosition={service.photo.objectPosition}
            priority
          />
        </div>
        <div className="relative container-page pt-40 pb-16 md:pt-52 md:pb-24">
          <p className="text-[0.72rem] font-semibold tracking-[0.24em] text-sun uppercase">
            {service.kicker}
          </p>
          <h1
            id="service-title"
            className="mt-4 max-w-3xl font-display text-[clamp(2.4rem,6vw,4.4rem)] leading-[1.05] font-extrabold text-ivory"
          >
            {service.title}
          </h1>
          <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-ivory/90 md:text-lg">
            {service.intro}
          </p>
          <ul className="mt-7 flex flex-wrap gap-2" aria-label="Caractéristiques">
            {service.highlights.map((highlight) => (
              <li key={highlight} className="sv-service__chip">
                {highlight}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-ivory py-20 md:py-28">
        <div className="container-page mx-auto max-w-2xl text-center">
          <p className="eyebrow eyebrow-centered">Page en préparation</p>
          <h2 className="mt-5 section-title text-[clamp(1.8rem,3.6vw,2.6rem)]">
            Réalisations, finitions et options <em>arrivent bientôt.</em>
          </h2>
          <p className="mx-auto mt-6 max-w-lg leading-[1.8] text-olive/80">
            En attendant, parlons de votre projet : un conseiller vient chez vous pour une étude
            gratuite et sans engagement.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={`${nav.quoteHref}?projet=${service.slug}`}
              className={cn(buttonVariants({ variant: "primary", size: "lg" }))}
            >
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
          <Link
            href="/#expertises"
            className="mt-10 inline-block text-sm font-semibold text-terracotta"
          >
            <span className="border-b border-sun pb-0.5">Voir tous nos savoir-faire</span>
          </Link>
        </div>
      </section>
    </V2PageShell>
  );
}
