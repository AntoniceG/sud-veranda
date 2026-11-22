import { Fragment, type CSSProperties } from "react";

/**
 * Engagements sous le hero : le visuel fourni par le client, repris tel quel. Un seul fil terracotta
 * qui court d'un bout à l'autre et se plie en quatre pictogrammes (10 ans avec son soleil, battants,
 * interlocuteur, Hexagone). Images fabriquées par `npm run assets:photos` (fond retiré) :
 *   - `engagements-ligne` : le fil seul ;
 *   - `engagements-soleil` : le rond jaune derrière le « 0 » de « 10 », séparé du fil pour pouvoir sortir ;
 *   - `engagements-liaison-1..3` : une colonne du fil, étirée pour l'allonger entre deux pictogrammes.
 * Les libellés sont du vrai texte, placé sous chaque pictogramme.
 *
 * - Grand écran : le fil est coupé en quatre morceaux aux endroits où il est droit et seul (`from` / `to`),
 *   reliés par des tronçons qui s'étirent : le fil prend toute la largeur et les pictogrammes s'écartent
 *   sans grossir. Il se dévoile de gauche à droite au défilement (voir `.sv-wire` dans site.css), puis le
 *   soleil sort du « 0 » (il part caché derrière l'anneau).
 * - Écran étroit : un extrait du fil par engagement (même image, recadrée en CSS), l'un sous l'autre.
 *
 * Repères en pixels de l'image d'origine (2000 x 230) : `x` : centre du pictogramme ; `crop` : position de
 * la fenêtre de 500 px recadrée sur mobile (centrée sur le pictogramme), en % de la course de l'image ;
 * le soleil occupe un carré de 160 px dont le coin haut-gauche est en (350, 20).
 */
const IMAGE = { width: 2000, height: 230 } as const;
const WINDOW = 500;
const SUN = { x: 350, y: 20, size: 160 } as const;

const ENGAGEMENTS = [
  { label: "Garantie 10 ans", x: 392, crop: 9.5, from: 0, to: 611 },
  { label: "Démarches accompagnées", x: 798, crop: 36.5, from: 611, to: 942 },
  { label: "Interlocuteur dédié", x: 1194, crop: 62.9, from: 942, to: 1320 },
  { label: "Fabrication française", x: 1616, crop: 91.1, from: 1320, to: 2000 },
] as const;

/** Début (en px de l'image) de la fenêtre recadrée : la fenêtre se déplace de 75 % de la course de l'image. */
const windowStart = (crop: number) => ((IMAGE.width - WINDOW) * crop) / 100;

/**
 * Le soleil : un simple rond jaune posé DERRIÈRE le fil (l'anneau du « 0 » est rempli et le cache en
 * partie, comme sur le dessin). `frame` : largeur (en px d'image) de la zone dans laquelle il est
 * positionné, `offset` : début de cette zone.
 */
function Sun({ frame, offset }: { frame: number; offset: number }) {
  const style: CSSProperties = {
    left: `${((SUN.x - offset) / frame) * 100}%`,
    top: `${(SUN.y / IMAGE.height) * 100}%`,
    width: `${(SUN.size / frame) * 100}%`,
  };

  return (
    <span className="sv-soleil" aria-hidden style={style}>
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
  );
}

export function HomeAssurances() {
  return (
    <section className="sv-wire bg-ivory pt-10 pb-4 md:pt-12 md:pb-7" aria-label="Nos engagements">
      <div className="sv-wire__stage">
        <div className="sv-wire__labels">
          <ul className="sv-wire__list">
            {ENGAGEMENTS.map((item, index) => (
              <Fragment key={item.label}>
                {index > 0 ? (
                  <li
                    className="sv-wire__link"
                    aria-hidden
                    style={{
                      backgroundImage: `url(/img/photos/engagements-liaison-${index}.webp)`,
                    }}
                  />
                ) : null}
                <li
                  className="sv-wire__item"
                  style={
                    {
                      "--x": `${(item.x / IMAGE.width) * 100}%`,
                      "--crop": `${item.crop}%`,
                      "--from": item.from,
                      "--span": item.to - item.from,
                      "--at": `${((item.x - item.from) / (item.to - item.from)) * 100}%`,
                    } as CSSProperties
                  }
                >
                  <span className="sv-wire__crop" aria-hidden>
                    {index === 0 ? <Sun frame={WINDOW} offset={windowStart(item.crop)} /> : null}
                    <span className="sv-wire__crop-img" />
                  </span>
                  <span className="sv-wire__piece" aria-hidden>
                    {index === 0 ? <Sun frame={item.to - item.from} offset={item.from} /> : null}
                    <span className="sv-wire__piece-img" />
                  </span>
                  <p className="sv-wire__label">{item.label}</p>
                </li>
              </Fragment>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
