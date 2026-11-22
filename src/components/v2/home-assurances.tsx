import type { ReactNode } from "react";
import { TerritoryMark } from "@/components/v2/territory-mark";
import { siteConfig } from "@/config/site.config";

interface Badge {
  /** Contenu du médaillon : un chiffre et son unité (pas de pictogramme), ou la marque du territoire. */
  coin: ReactNode;
  title: string;
  text: string;
  enabled: boolean;
}

const Figure = ({ value, unit }: { value: string; unit: string }) => (
  <>
    <span className="sv-badge__num">{value}</span>
    <span className="sv-badge__unit">{unit}</span>
  </>
);

/** Quatre engagements sous le hero. La décennale suit `certifications.decennale.enabled`. */
const BADGES: readonly Badge[] = [
  {
    coin: <Figure value="10" unit="ans" />,
    title: "Garantie décennale",
    text: "Vos travaux sont couverts pendant dix ans.",
    enabled: siteConfig.certifications.decennale.enabled,
  },
  {
    coin: <Figure value="0" unit="dossier" />,
    title: "Démarches administratives",
    text: "Déclaration préalable, permis : nous nous en occupons.",
    enabled: true,
  },
  {
    coin: <Figure value="1" unit="contact" />,
    title: "Un seul interlocuteur",
    text: "Le même contact, de l'étude à la pose.",
    enabled: true,
  },
  {
    coin: <TerritoryMark className="size-8" />,
    title: "Fabriqué en France",
    text: "Des vérandas conçues dans des ateliers français.",
    enabled: true,
  },
].filter((badge) => badge.enabled);

/** Quatre pastilles séparées, en relief (voir `.sv-badge` dans site.css). */
export function HomeAssurances() {
  return (
    <section className="sv-badges" aria-label="Nos engagements">
      <div className="container-page">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {BADGES.map((badge, index) => (
            <li
              key={badge.title}
              className="sv-badge reveal"
              style={{ "--i": index } as React.CSSProperties}
            >
              <span className="sv-badge__coin">{badge.coin}</span>
              <div>
                <p className="font-display text-[1.22rem] leading-tight font-medium text-terracotta">
                  {badge.title}
                </p>
                <p className="mt-2 text-[0.88rem] leading-snug text-olive-soft">{badge.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
