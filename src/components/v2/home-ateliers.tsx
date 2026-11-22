import { Gem } from "lucide-react";
import { FranceMap } from "@/components/v2/france-map";
import { siteConfig } from "@/config/site.config";

const { suppliers } = siteConfig;

/** « Nos ateliers » : les fabricants partenaires et la carte de France en relief. */
export function HomeAteliers() {
  return (
    <section
      id="ateliers"
      className="overflow-hidden bg-ivory py-24 md:py-32"
      aria-labelledby="ateliers-title"
    >
      <div className="container-page grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <p className="reveal eyebrow">Nos ateliers partenaires</p>
          <h2
            id="ateliers-title"
            className="reveal mt-5 section-title"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            Deux ateliers français, <em>un seul niveau d&apos;exigence.</em>
          </h2>
          <p
            className="reveal mt-7 max-w-xl text-lg leading-relaxed text-olive/85"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            Nous ne fabriquons pas : nous choisissons. Pour chaque projet, Sud Véranda s&apos;appuie
            sur l&apos;atelier dont le savoir-faire correspond le mieux à votre architecture.
          </p>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {suppliers.partners.map((partner, index) => (
              <article
                key={partner.name}
                className="sv-card reveal p-6 md:p-7"
                style={{ "--i": index + 2, "--card-bg": "var(--stone)" } as React.CSSProperties}
              >
                <p className="text-[0.7rem] font-semibold tracking-[0.22em] text-terracotta uppercase">
                  Atelier {String(index + 1).padStart(2, "0")} · {partner.region}
                </p>
                <h3 className="mt-3 font-display text-[1.65rem] leading-tight text-olive">
                  {partner.name}
                </h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-olive-soft">
                  {partner.description}
                </p>
              </article>
            ))}
          </div>

          <div
            className="reveal mt-8 flex items-start gap-4 rounded-[0.375rem] border border-line p-5"
            style={{ "--i": 4 } as React.CSSProperties}
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-stone text-terracotta">
              <Gem size={20} strokeWidth={1.6} aria-hidden />
            </span>
            <p className="font-display text-xl leading-snug text-olive">
              Le détail fait la différence :{" "}
              <em className="text-terracotta">
                rails encastrés, profilés fins, vitrages grande hauteur.
              </em>
            </p>
          </div>
        </div>

        <div className="reveal-fade lg:col-span-6">
          <FranceMap />
        </div>
      </div>
    </section>
  );
}
