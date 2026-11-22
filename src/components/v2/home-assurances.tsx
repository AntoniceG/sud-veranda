import type { CSSProperties } from "react";
import { PhotoImage } from "@/components/v2/photo-image";

/**
 * Engagements sous le hero : le visuel fourni par le client, repris tel quel. Un seul fil terracotta
 * qui court d'un bout à l'autre et se plie en quatre pictogrammes (10 ans avec son soleil, battants,
 * interlocuteur, Hexagone). Deux images sont fabriquées par `npm run assets:photos` (fond retiré) :
 *   - `engagements-ligne` : le fil seul ;
 *   - `engagements-soleil` : le soleil derrière le « 0 » de « 10 », séparé du fil pour pouvoir bouger.
 * Les libellés sont du vrai texte, placé sous chaque pictogramme.
 *
 * - Grand écran : le fil prolongé jusqu'aux bords de la page (deux traits fins qui prolongent ses
 *   pointes), libellés dessous ; il se dévoile de gauche à droite au défilement (voir `.sv-wire` dans
 *   site.css), puis le soleil se lève derrière le « 0 » et ne cesse plus de respirer.
 * - Écran étroit : un extrait du fil par engagement (même image, recadrée en CSS), l'un sous l'autre.
 *
 * Repères en pixels de l'image d'origine (2000 x 230) : `x` : centre du pictogramme, en % de sa largeur ;
 * `crop` : position de la fenêtre de 500 px recadrée sur mobile (centrée sur le pictogramme), en % de la
 * course de l'image ; le soleil occupe un carré de 160 px dont le coin haut-gauche est en (350, 20).
 */
const IMAGE = { width: 2000, height: 230 } as const;
const WINDOW = 500;
const SUN = { x: 350, y: 20, size: 160 } as const;

const ENGAGEMENTS = [
  { label: "Garantie 10 ans", x: 19.6, crop: 9.5 },
  { label: "Démarches accompagnées", x: 39.9, crop: 36.5 },
  { label: "Interlocuteur dédié", x: 59.7, crop: 62.9 },
  { label: "Fabrication française", x: 80.8, crop: 91.1 },
] as const;

/** Début (en px de l'image) de la fenêtre recadrée : la fenêtre se déplace de 75 % de la course de l'image. */
const windowStart = (crop: number) => ((IMAGE.width - WINDOW) * crop) / 100;

/**
 * Le soleil : rayons fins qui tournent très lentement, halo qui palpite, disque qui respire. Il est posé
 * DERRIÈRE le fil, dont l'anneau du « 0 » est rempli et le cache en partie, comme sur le dessin.
 * `frame` : largeur de la zone (en px d'image) dans laquelle il est positionné, `offset` : son décalage.
 */
function Sun({ frame, offset = 0 }: { frame: number; offset?: number }) {
  const style: CSSProperties = {
    left: `${((SUN.x - offset) / frame) * 100}%`,
    top: `${(SUN.y / IMAGE.height) * 100}%`,
    width: `${(SUN.size / frame) * 100}%`,
  };

  return (
    <span className="sv-soleil" aria-hidden style={style}>
      <span className="sv-soleil__aura">
        <span className="sv-soleil__rays" />
        <span className="sv-soleil__halo" />
      </span>
      <span className="sv-soleil__disc">
        <picture>
          <source type="image/avif" srcSet="/img/photos/engagements-soleil.avif" />
          <source type="image/webp" srcSet="/img/photos/engagements-soleil.webp" />
          <img
            src="/img/photos/engagements-soleil.webp"
            alt=""
            width={SUN.size}
            height={SUN.size}
            loading="lazy"
            decoding="async"
          />
        </picture>
      </span>
    </span>
  );
}

export function HomeAssurances() {
  return (
    <section className="sv-wire bg-ivory pt-10 pb-4 md:pt-12 md:pb-7" aria-label="Nos engagements">
      <div className="sv-wire__stage">
        <div className="sv-wire__row" aria-hidden>
          <i className="sv-wire__lead sv-wire__lead--left" />
          <div className="sv-wire__figure">
            <Sun frame={IMAGE.width} />
            <PhotoImage
              slug="engagements-ligne"
              alt=""
              widths={[1000, 2000]}
              sizes="(min-width: 1024px) 65rem, 1px"
              width={IMAGE.width}
              height={IMAGE.height}
            />
          </div>
          <i className="sv-wire__lead sv-wire__lead--right" />
        </div>

        <div className="sv-wire__labels">
          <ul className="sv-wire__list">
            {ENGAGEMENTS.map((item, index) => (
              <li
                key={item.label}
                style={{ "--x": `${item.x}%`, "--crop": `${item.crop}%` } as CSSProperties}
              >
                <span className="sv-wire__crop" aria-hidden>
                  {index === 0 ? <Sun frame={WINDOW} offset={windowStart(item.crop)} /> : null}
                  <span className="sv-wire__crop-img" />
                </span>
                <p className="sv-wire__label">{item.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
