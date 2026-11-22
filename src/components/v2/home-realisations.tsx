import Image from "next/image";
import { RealisationArt } from "@/components/v2/realisation-art";
import { showPlaceholders } from "@/lib/v2/placeholders";
import { REALISATIONS, type Realisation } from "@/lib/v2/realisations";

function Tile({ item }: { item: Realisation }) {
  return (
    <figure className="sv-tile sv-relief">
      {item.photo ? (
        <Image
          src={item.photo.src}
          alt={item.photo.alt}
          fill
          sizes="(min-width: 768px) 20rem, 15rem"
          className="object-cover"
        />
      ) : (
        <RealisationArt kind={item.kind} tone={item.tone} id={item.id} />
      )}
      <figcaption>
        <p className="font-display text-xl leading-tight">{item.title}</p>
        <p className="mt-1 text-xs font-semibold tracking-[0.18em] text-sun uppercase">
          {item.place}
        </p>
      </figcaption>
    </figure>
  );
}

/**
 * Bandeau de réalisations qui défile en continu (CSS pur, pause au survol). Sans photo livrée, il
 * montre des illustrations d'exemple, masquées sur le site publié quand `demo` passe à `false`.
 */
export function HomeRealisations() {
  const items = REALISATIONS.filter((item) => item.photo || showPlaceholders);
  if (items.length === 0) return null;

  return (
    <section
      id="realisations"
      className="bg-stone py-20 md:py-28"
      aria-labelledby="realisations-title"
    >
      <div className="container-page">
        <div className="reveal max-w-2xl">
          <p className="eyebrow">Réalisations</p>
          <h2 id="realisations-title" className="mt-5 section-title">
            Des pièces de vie qui <em>captent la lumière.</em>
          </h2>
        </div>
      </div>

      <div className="sv-marquee mt-10" role="region" aria-label="Exemples de réalisations">
        <div className="sv-marquee__track">
          <div className="sv-marquee__set">
            {items.map((item) => (
              <Tile key={item.id} item={item} />
            ))}
          </div>
          {/* Second jeu identique : boucle sans couture, ignoré des lecteurs d'écran. */}
          <div className="sv-marquee__set" aria-hidden>
            {items.map((item) => (
              <Tile key={`${item.id}-bis`} item={item} />
            ))}
          </div>
        </div>
      </div>

      {!items.some((item) => item.photo) ? (
        <p className="container-page text-sm text-olive-soft">
          Illustrations d&apos;exemple : les photos de vos chantiers prendront leur place.
        </p>
      ) : null}
    </section>
  );
}
