import { DepartementMaps } from "@/components/v2/departement-maps";
import { siteConfig } from "@/config/site.config";

const { area } = siteConfig;

/** Zone d'intervention : texte local (SEO), puis les cartes en relief des trois départements. */
export function HomeZone() {
  return (
    <section className="bg-ivory py-24 md:py-36" aria-labelledby="zone-title">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <p className="reveal eyebrow eyebrow-centered">Zone d&apos;intervention</p>
          <h2
            id="zone-title"
            className="reveal mt-5 section-title"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            Au cœur de la {area.region}, <em>au plus près de chez vous.</em>
          </h2>
          <p
            className="reveal mx-auto mt-8 max-w-2xl text-[1.05rem] leading-[1.8] text-olive/80"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            Basés à {area.baseCity}, nous réalisons vérandas et extensions de maison dans les
            Bouches-du-Rhône, le Var et le Vaucluse. Étude à domicile gratuite.
          </p>
        </div>
      </div>

      <div
        className="sv-zone__maps reveal mt-12 md:mt-16"
        style={{ "--i": 3 } as React.CSSProperties}
      >
        <DepartementMaps />
      </div>
    </section>
  );
}
