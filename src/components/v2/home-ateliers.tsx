import { FranceMap } from "@/components/v2/france-map";
import { FrFlag } from "@/components/v2/fr-flag";
import { SectionOrnament } from "@/components/v2/section-ornament";
import { siteConfig } from "@/config/site.config";
import type { SupplierConfig } from "@/config/site.schema";
import { cn } from "@/lib/utils";

const { suppliers } = siteConfig;

/** Badge d'un atelier partenaire : en relief comme les badges de confiance, relié à la carte par un pointillé doré. */
function AtelierBadge({
  partner,
  side,
  index,
}: {
  partner: SupplierConfig;
  side: "left" | "right";
  index: number;
}) {
  return (
    <article
      className={cn("sv-badge sv-side reveal", side === "left" ? "order-2 xl:order-1" : "order-3")}
      data-side={side}
      style={{ "--i": index } as React.CSSProperties}
    >
      <p className="flex items-center gap-2.5 text-[0.68rem] font-semibold tracking-[0.22em] text-terracotta uppercase">
        <FrFlag className="h-[0.8rem] w-[1.2rem] rounded-[2px]" />
        {partner.region}
      </p>
      <h3 className="font-display text-[1.55rem] leading-tight font-medium text-olive">
        {partner.name}
      </h3>
      <p className="text-[0.92rem] leading-[1.7] text-olive-soft">{partner.description}</p>
    </article>
  );
}

/**
 * « Fabrication française » : titre centré, la carte en relief fournie par le client au milieu,
 * le badge d'Alu Glass à gauche et celui de Vérandas Leymarie à droite (sous la carte sur mobile).
 */
export function HomeAteliers() {
  const [left, right] = suppliers.partners;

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

        <div className="mt-10 grid items-center gap-6 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,34rem)_minmax(0,1fr)] xl:gap-12">
          {left ? <AtelierBadge partner={left} side="left" index={0} /> : null}
          <div className="reveal-fade order-1 mx-auto w-full max-w-[34rem] md:col-span-2 xl:order-2 xl:col-span-1 xl:max-w-[34rem]">
            <FranceMap />
          </div>
          {right ? <AtelierBadge partner={right} side="right" index={1} /> : null}
        </div>
      </div>
    </section>
  );
}
