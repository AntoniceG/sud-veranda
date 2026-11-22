import { PhotoImage } from "@/components/v2/photo-image";
import { showPlaceholders } from "@/lib/v2/placeholders";
import { REALISATIONS, type Realisation } from "@/lib/v2/realisations";

function Tile({ item }: { item: Realisation }) {
  return (
    <figure className="sv-tile">
      <PhotoImage
        slug={item.slug}
        alt={item.alt}
        widths={[480, 960]}
        sizes="(min-width: 768px) 26rem, 17rem"
        objectPosition={item.objectPosition}
      />
      <figcaption>
        <p className="text-[0.68rem] font-semibold tracking-[0.2em] text-sun uppercase">
          {item.label}
        </p>
        <p className="mt-1 font-display text-[1.2rem] leading-tight font-medium">{item.title}</p>
      </figcaption>
    </figure>
  );
}

/**
 * Carrousel de photos qui défile en continu (CSS pur, pause au survol), avec une fine ligne bleu,
 * blanc, rouge au pied de chaque photo. Les photos d'ambiance (`demo`) disparaissent du site
 * publié dès que `demo` passe à `false`.
 */
export function HomeRealisations() {
  const items = REALISATIONS.filter((item) => !item.demo || showPlaceholders);
  if (items.length === 0) return null;
  const hasAmbiance = items.some((item) => item.demo);

  return (
    <section
      id="realisations"
      className="bg-ivory pt-28 pb-24 md:pt-36 md:pb-32"
      aria-labelledby="realisations-title"
    >
      <div className="container-page">
        <div className="reveal mx-auto max-w-2xl text-center">
          <p className="eyebrow eyebrow-centered">Réalisations</p>
          <h2 id="realisations-title" className="mt-5 section-title">
            Des pièces de vie qui <em>captent la lumière.</em>
          </h2>
        </div>
      </div>

      <div className="sv-marquee mt-14" role="region" aria-label="Photos de réalisations">
        <div className="sv-marquee__track">
          <div className="sv-marquee__set">
            {items.map((item) => (
              <Tile key={item.slug} item={item} />
            ))}
          </div>
          {/* Second jeu identique : boucle sans couture, ignoré des lecteurs d'écran. */}
          <div className="sv-marquee__set" aria-hidden>
            {items.map((item) => (
              <Tile key={`${item.slug}-bis`} item={{ ...item, alt: "" }} />
            ))}
          </div>
        </div>
      </div>

      {hasAmbiance ? (
        <p className="container-page mt-2 text-center text-[0.8rem] text-olive-soft">
          Photos d&apos;ambiance : celles de vos chantiers prendront leur place.
        </p>
      ) : null}
    </section>
  );
}
