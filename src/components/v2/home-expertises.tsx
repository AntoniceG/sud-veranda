import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { PhotoImage } from "@/components/v2/photo-image";
import { siteConfig } from "@/config/site.config";

const { services, nav } = siteConfig;

/**
 * Savoir-faire : trois cartes (extensions bois, pièces de vie et demi-saison en aluminium, pergolas et
 * carports), pilotées par site.config.ts. Une photo en fond de chaque carte, le texte par-dessus ; le
 * titre et les caractéristiques mènent à la page du savoir-faire.
 *
 * Grand écran avec souris : des volets. La carte survolée (ou qui a le focus clavier) s'élargit comme une
 * baie qui coulisse ; les deux autres se replient en bandeaux étroits où ne reste que leur titre, debout.
 * Au repos, les trois cartes sont égales (voir `.sv-services` dans site.css).
 *
 * Mobile et tablette : des cartes qui s'empilent. Chacune se cale en haut de l'écran, la suivante glisse
 * par-dessus et celle du dessous recule un peu en s'assombrissant.
 */
export function HomeExpertises() {
  return (
    <section id="expertises" className="bg-ivory py-24 md:py-36" aria-labelledby="expertises-title">
      <div className="container-page">
        <div className="reveal mx-auto max-w-3xl text-center">
          <p className="eyebrow eyebrow-centered">Nos savoir-faire</p>
          <h2 id="expertises-title" className="mt-5 section-title">
            Agrandir, éclairer, <em>faire respirer</em> votre maison.
          </h2>
        </div>

        <div className="sv-services mt-16 grid gap-6 lg:grid-cols-3 lg:gap-8">
          {services.map((service, index) => {
            const href = `/${service.slug}`;
            return (
              <article
                key={service.slug}
                className="sv-service reveal"
                style={{ "--i": index } as React.CSSProperties}
              >
                <div className="sv-service__photo" aria-hidden>
                  <PhotoImage
                    slug={service.photo.slug}
                    alt=""
                    widths={[480, 960, 1280]}
                    sizes="(min-width: 1024px) 44rem, 100vw"
                    objectPosition={service.photo.objectPosition}
                  />
                </div>

                {/* Volet replié (grand écran, quand une autre carte est ouverte) : le titre seul, debout. */}
                <p className="sv-service__tab" aria-hidden>
                  {service.title}
                </p>

                <div className="sv-service__body">
                  <p className="text-[0.68rem] font-semibold tracking-[0.22em] text-sun uppercase">
                    {service.kicker}
                  </p>
                  <h3 className="mt-3 font-display text-[1.75rem] leading-tight font-bold">
                    <Link href={href} className="sv-service__title">
                      {service.title}
                    </Link>
                  </h3>
                  <p className="mt-4 leading-[1.7] text-ivory/85">{service.intro}</p>
                  <ul className="mt-6 flex flex-wrap gap-2" aria-label="Caractéristiques">
                    {service.highlights.map((highlight) => (
                      <li key={highlight}>
                        <Link href={href} className="sv-service__chip">
                          {highlight}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold">
                    <Link href={href} className="inline-flex items-center gap-2 text-ivory">
                      <span className="border-b border-sun pb-0.5">Découvrir</span>
                      <ArrowRight size={16} aria-hidden />
                    </Link>
                    <Link
                      href={`${nav.quoteHref}?projet=${service.slug}`}
                      className="text-ivory/80 hover:text-ivory"
                    >
                      Demander un devis
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
