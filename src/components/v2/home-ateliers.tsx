import { FranceMap } from "@/components/v2/france-map";
import { FrFlag } from "@/components/v2/fr-flag";
import { siteConfig } from "@/config/site.config";

const { suppliers } = siteConfig;

/**
 * « Nos ateliers » : titre centré, carte de France en relief centrée, puis la localisation des
 * ateliers partenaires en dessous (un drapeau tricolore à côté de chaque région).
 */
export function HomeAteliers() {
  return (
    <section
      id="ateliers"
      className="overflow-hidden bg-stone py-24 md:py-36"
      aria-labelledby="ateliers-title"
    >
      <div className="container-page">
        <div className="reveal mx-auto max-w-3xl text-center">
          <p className="eyebrow eyebrow-centered">Nos ateliers partenaires</p>
          <h2 id="ateliers-title" className="mt-5 section-title">
            Deux ateliers français, <em>un seul niveau d&apos;exigence.</em>
          </h2>
          <p className="mx-auto mt-7 max-w-xl text-[1.05rem] leading-[1.8] text-olive/80">
            Nous ne fabriquons pas : nous choisissons. Pour chaque projet, Sud Véranda s&apos;appuie
            sur l&apos;atelier dont le savoir-faire correspond le mieux à votre architecture.
          </p>
        </div>

        <div className="reveal-fade mx-auto mt-10 max-w-[34rem] md:mt-14">
          <FranceMap />
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2 md:gap-8">
          {suppliers.partners.map((partner, index) => (
            <article
              key={partner.name}
              className="sv-card reveal p-8 md:p-9"
              style={{ "--i": index, "--card-bg": "var(--ivory)" } as React.CSSProperties}
            >
              <p className="flex items-center gap-2.5 text-[0.7rem] font-semibold tracking-[0.22em] text-terracotta uppercase">
                <FrFlag className="h-[0.8rem] w-[1.2rem] rounded-[2px]" />
                Atelier {String(index + 1).padStart(2, "0")} · {partner.region}
              </p>
              <h3 className="mt-4 font-display text-[1.7rem] leading-tight font-medium text-olive">
                {partner.name}
              </h3>
              <p className="mt-3 leading-[1.75] text-olive-soft">{partner.description}</p>
            </article>
          ))}
        </div>

        <p className="reveal mx-auto mt-12 max-w-2xl text-center font-display text-[1.35rem] leading-snug text-olive">
          Le détail fait la différence :{" "}
          <span className="text-terracotta">
            rails encastrés, profilés fins, vitrages grande hauteur.
          </span>
        </p>
      </div>
    </section>
  );
}
