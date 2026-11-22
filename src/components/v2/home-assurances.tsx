import { FileCheck2, ShieldCheck, UserRound } from "lucide-react";
import { siteConfig } from "@/config/site.config";

/** Trois engagements sous le hero. La garantie décennale suit `certifications.decennale.enabled`. */
const ITEMS = [
  {
    icon: ShieldCheck,
    title: "Garantie décennale",
    text: "Vos travaux sont couverts pendant dix ans.",
    enabled: siteConfig.certifications.decennale.enabled,
  },
  {
    icon: FileCheck2,
    title: "Démarches administratives",
    text: "Déclaration préalable, permis : nous nous en occupons.",
    enabled: true,
  },
  {
    icon: UserRound,
    title: "Un seul interlocuteur",
    text: "Le même contact, de l'étude à la pose.",
    enabled: true,
  },
].filter((item) => item.enabled);

export function HomeAssurances() {
  return (
    <section className="sv-assurances" aria-label="Nos engagements">
      <div className="container-page">
        <ul className="sv-relief reveal grid rounded-[0.5rem] bg-ivory md:grid-cols-3">
          {ITEMS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="sv-assurance flex items-center gap-4 p-6 md:p-7">
              <span className="sv-assurance__icon">
                <Icon size={22} strokeWidth={1.6} aria-hidden />
              </span>
              <div>
                <p className="font-display text-xl leading-tight text-terracotta">{title}</p>
                <p className="mt-1 text-sm leading-snug text-olive-soft">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
