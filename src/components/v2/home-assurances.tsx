import { FileCheck2, ShieldCheck, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { FrFlag } from "@/components/v2/fr-flag";
import { siteConfig } from "@/config/site.config";

interface Badge {
  icon: ReactNode;
  title: string;
  text: string;
  enabled: boolean;
}

/** Quatre engagements sous le hero. La décennale suit `certifications.decennale.enabled`. */
const BADGES: readonly Badge[] = [
  {
    icon: <ShieldCheck size={24} strokeWidth={1.5} aria-hidden />,
    title: "Garantie décennale",
    text: "Vos travaux sont couverts pendant dix ans.",
    enabled: siteConfig.certifications.decennale.enabled,
  },
  {
    icon: <FileCheck2 size={24} strokeWidth={1.5} aria-hidden />,
    title: "Démarches administratives",
    text: "Déclaration préalable, permis : nous nous en occupons.",
    enabled: true,
  },
  {
    icon: <UserRound size={24} strokeWidth={1.5} aria-hidden />,
    title: "Un seul interlocuteur",
    text: "Le même contact, de l'étude à la pose.",
    enabled: true,
  },
  {
    icon: <FrFlag className="h-[1.05rem] w-[1.6rem] rounded-[2px]" />,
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
              <span className="sv-badge__coin">{badge.icon}</span>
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
