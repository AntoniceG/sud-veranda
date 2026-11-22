import { FranceMap } from "@/components/v2/france-map";
import { FrFlag } from "@/components/v2/fr-flag";
import { SectionOrnament } from "@/components/v2/section-ornament";
import { siteConfig } from "@/config/site.config";

const { suppliers } = siteConfig;

/**
 * « Nos ateliers » : section resserrée. Titre centré, carte de France en relief fournie par le
 * client (étiquettes comprises), puis les deux ateliers partenaires en dessous, chacun avec un
 * petit drapeau tricolore à côté de sa région.
 */
export function HomeAteliers() {
  return (
    <section
      id="ateliers"
      className="relative bg-stone py-20 md:py-24"
      aria-labelledby="ateliers-title"
    >
      <SectionOrnament />
      <div className="container-page">
        <div className="reveal mx-auto max-w-2xl text-center">
          <p className="eyebrow eyebrow-centered">Fabrication française</p>
          <h2 id="ateliers-title" className="mt-5 section-title">
            Fabriquée en France, <em>choisie pour votre maison.</em>
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-[1.02rem] leading-[1.8] text-olive/80">
            Sud Véranda s&apos;associe à deux fabricants français, l&apos;un en Normandie,
            l&apos;autre en Haute-Savoie. Selon l&apos;architecture de votre maison, nous retenons
            l&apos;atelier le plus adapté ; vous gardez un seul interlocuteur.
          </p>
        </div>

        <div className="reveal-fade mx-auto mt-8 max-w-[32rem] md:mt-10">
          <FranceMap />
        </div>

        <div className="mx-auto mt-8 grid max-w-3xl gap-5 md:grid-cols-2 md:gap-6">
          {suppliers.partners.map((partner, index) => (
            <article
              key={partner.name}
              className="sv-card reveal p-6 md:p-7"
              style={{ "--i": index, "--card-bg": "var(--ivory)" } as React.CSSProperties}
            >
              <p className="flex items-center gap-2.5 text-[0.68rem] font-semibold tracking-[0.22em] text-terracotta uppercase">
                <FrFlag className="h-[0.8rem] w-[1.2rem] rounded-[2px]" />
                {partner.region}
              </p>
              <h3 className="mt-3 font-display text-[1.5rem] leading-tight font-medium text-olive">
                {partner.name}
              </h3>
              <p className="mt-2 text-[0.95rem] leading-[1.7] text-olive-soft">
                {partner.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
