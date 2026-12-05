import { Fragment, type CSSProperties } from "react";

/**
 * Engagements sous le hero : le visuel fourni par le client, repris tel quel. Un seul fil terracotta
 * qui court d'un bout à l'autre et se plie en quatre pictogrammes (10 ans avec son soleil, battants,
 * interlocuteur, Hexagone). Images fabriquées par `npm run assets:photos` (fond retiré) :
 *   - `engagements-ligne-v2` : le fil seul (2000 px, et 4000 px pour les écrans haute densité) ;
 *   - `engagements-soleil` : le rond jaune derrière le « 0 » de « 10 », séparé du fil pour pouvoir sortir
 *     (et `-2x`) ;
 *   - `engagements-liaison-1..3` (et `-2x`) : une colonne du fil, étirée pour l'allonger entre deux
 *     pictogrammes.
 * Les libellés sont du vrai texte, placé sous chaque pictogramme.
 *
 * - Grand écran : le fil est coupé en quatre morceaux aux endroits où il est droit et seul (`from` / `to`),
 *   reliés par des tronçons qui s'étirent : le fil prend toute la largeur et les pictogrammes s'écartent
 *   sans grossir. Il se dévoile de gauche à droite au défilement (voir `.sv-wire` dans site.css), puis le
 *   soleil sort du « 0 » (il part caché derrière l'anneau).
 * - Mobile et tablette : un fil droit descend au milieu de l'écran (tracé en CSS). Les pictogrammes et
 *   les libellés sont posés dessus, l'un sous l'autre, et l'interrompent. Chaque pictogramme est un
 *   extrait de la même image (fenêtre de 340 px centrée sur lui, recadrée en CSS) : le fil horizontal sur
 *   lequel il est dessiné s'efface de part et d'autre.
 *
 * Repères en pixels de l'image d'origine (2000 x 230) : `x` : centre du pictogramme ; `from` / `to` : bornes
 * du morceau de fil du grand écran ; `top` / `bottom` : haut et bas du pictogramme (ombre comprise), pour
 * la fenêtre du mobile ; le soleil occupe un carré de 160 px dont le coin haut-gauche est en (350, 20).
 */
const IMAGE = { width: 2000, height: 230 } as const;
const WINDOW = 340;
const SUN = { x: 350, y: 20, size: 160 } as const;

interface Engagement {
  label: string;
  x: number;
  from: number;
  to: number;
  top: number;
  bottom: number;
}

const ENGAGEMENTS: readonly Engagement[] = [
  { label: "Garantie 10 ans", x: 392, from: 0, to: 611, top: 14, bottom: 213 },
  { label: "Démarches accompagnées", x: 798, from: 611, to: 942, top: 50, bottom: 228 },
  { label: "Interlocuteur dédié", x: 1194, from: 942, to: 1320, top: 39, bottom: 208 },
  { label: "Fabrication française", x: 1616, from: 1320, to: 2000, top: 35, bottom: 230 },
];

/** Cadre (en px de l'image) dans lequel un dessin est recadré. */
interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Fenêtre du mobile : 340 px de large centrés sur le pictogramme, du haut au bas du pictogramme. */
const pictogram = (item: Engagement): Box => ({
  left: item.x - WINDOW / 2,
  top: item.top,
  width: WINDOW,
  height: item.bottom - item.top,
});

/**
 * Le soleil : un simple rond jaune posé DERRIÈRE le fil (l'anneau du « 0 » est rempli et le cache en
 * partie, comme sur le dessin). `box` : cadre (en px d'image) de la zone dans laquelle il est positionné.
 */
function Sun({ box }: { box: Box }) {
  const style: CSSProperties = {
    left: `${((SUN.x - box.left) / box.width) * 100}%`,
    top: `${((SUN.y - box.top) / box.height) * 100}%`,
    width: `${(SUN.size / box.width) * 100}%`,
  };

  return (
    <span className="sv-soleil" aria-hidden style={style}>
      <picture>
        <source
          type="image/avif"
          srcSet="/img/photos/engagements-soleil.avif 1x, /img/photos/engagements-soleil-2x.avif 2x"
        />
        <source
          type="image/webp"
          srcSet="/img/photos/engagements-soleil.webp 1x, /img/photos/engagements-soleil-2x.webp 2x"
        />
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
            {ENGAGEMENTS.map((item, index) => {
              const crop = pictogram(item);
              return (
                <Fragment key={item.label}>
                  {index > 0 ? (
                    <li
                      className="sv-wire__link"
                      aria-hidden
                      style={{
                        backgroundImage: `image-set(url(/img/photos/engagements-liaison-${index}.webp) 1x, url(/img/photos/engagements-liaison-${index}-2x.webp) 2x)`,
                      }}
                    />
                  ) : null}
                  <li
                    className="sv-wire__item"
                    style={
                      {
                        "--x": `${(item.x / IMAGE.width) * 100}%`,
                        "--from": item.from,
                        "--span": item.to - item.from,
                        "--at": `${((item.x - item.from) / (item.to - item.from)) * 100}%`,
                        "--win-left": crop.left,
                        "--win-top": crop.top,
                        "--win-width": crop.width,
                        "--win-height": crop.height,
                      } as CSSProperties
                    }
                  >
                    <span className="sv-wire__crop" aria-hidden>
                      {index === 0 ? <Sun box={crop} /> : null}
                      <span className="sv-wire__crop-img" />
                    </span>
                    <span className="sv-wire__piece" aria-hidden>
                      {index === 0 ? (
                        <Sun
                          box={{
                            left: item.from,
                            top: 0,
                            width: item.to - item.from,
                            height: IMAGE.height,
                          }}
                        />
                      ) : null}
                      <span className="sv-wire__piece-img" />
                    </span>
                    <p className="sv-wire__label">{item.label}</p>
                  </li>
                </Fragment>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
