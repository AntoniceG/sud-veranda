import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ServiceIcon } from "@/components/v2/icons";
import { siteConfig } from "@/config/site.config";

const { services, nav } = siteConfig;

/** Savoir-faire : trois colonnes (vérandas, extensions, verrières), pilotées par site.config.ts. */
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

        <div className="mt-16 grid gap-6 lg:grid-cols-3 lg:gap-8">
          {services.map((service, index) => (
            <article
              key={service.slug}
              className="sv-card reveal flex flex-col p-8 md:p-10"
              style={{ "--i": index } as React.CSSProperties}
            >
              <span className="grid size-16 place-items-center rounded-full border border-line text-terracotta">
                <ServiceIcon name={service.iconKey} className="size-9" />
              </span>
              <h3 className="mt-8 font-display text-[1.7rem] leading-tight font-medium text-olive">
                {service.title}
              </h3>
              <p className="mt-4 leading-[1.75] text-olive-soft">{service.intro}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {service.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="rounded-full border border-line px-3 py-1 text-[0.78rem] text-olive"
                  >
                    {highlight}
                  </li>
                ))}
              </ul>
              <Link
                href={nav.quoteHref}
                className="mt-auto inline-flex items-center gap-2 pt-9 text-sm font-semibold text-terracotta"
              >
                <span className="border-b border-sun pb-0.5">Demander un devis</span>
                <ArrowRight size={16} aria-hidden />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
