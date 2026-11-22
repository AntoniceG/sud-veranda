import type { CSSProperties } from "react";
import { PhotoImage } from "@/components/v2/photo-image";

/**
 * Engagements sous le hero : le visuel fourni par le client, repris tel quel. Un seul fil terracotta
 * qui court d'un bout à l'autre et se plie en quatre pictogrammes (10 ans avec son soleil, battants,
 * interlocuteur, Hexagone). L'image (fond retiré par `npm run assets:photos`) ne contient QUE le fil ;
 * les libellés sont du vrai texte, placé sous chaque pictogramme.
 *
 * - Grand écran : le fil entier, libellés en dessous ; il se dévoile de gauche à droite au défilement
 *   (timeline de vue CSS, voir `.sv-wire` dans site.css).
 * - Écran étroit : un extrait du fil par engagement (même image, recadrée en CSS), l'un sous l'autre.
 *
 * `x` : centre du pictogramme en % de la largeur de l'image (2000 px) ; `crop` : position de la fenêtre
 * recadrée sur mobile (centrée sur le pictogramme), en % de la course de l'image.
 */
const ENGAGEMENTS = [
  { label: "Garantie 10 ans", x: 19.6, crop: 9.5 },
  { label: "Démarches accompagnées", x: 39.9, crop: 36.5 },
  { label: "Interlocuteur dédié", x: 59.7, crop: 62.9 },
  { label: "Fabrication française", x: 80.8, crop: 91.1 },
] as const;

export function HomeAssurances() {
  return (
    <section className="sv-wire bg-ivory pt-16 pb-8 md:pt-20 md:pb-12" aria-label="Nos engagements">
      <div className="container-page">
        <div className="sv-wire__stage">
          <div className="sv-wire__full" aria-hidden>
            <PhotoImage
              slug="engagements-fil"
              alt=""
              widths={[1000, 2000]}
              sizes="(min-width: 1024px) 74rem, 1px"
              width={2000}
              height={230}
            />
          </div>

          <ul className="sv-wire__list">
            {ENGAGEMENTS.map((item, index) => (
              <li
                key={item.label}
                style={
                  { "--i": index, "--x": `${item.x}%`, "--crop": `${item.crop}%` } as CSSProperties
                }
              >
                <span className="sv-wire__crop" aria-hidden />
                <p className="sv-wire__label">{item.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
