import { RoomGallery } from "@/components/v2/room-gallery";
import { showPlaceholders } from "@/lib/v2/placeholders";
import { REALISATIONS } from "@/lib/v2/realisations";

/**
 * « Pièce par pièce » : les réalisations présentées par usage de la pièce (salon, cuisine et salle
 * à manger, salon d'été) dans un carrousel filtrable, avec une fine ligne bleu, blanc, rouge au
 * pied de chaque photo. Les photos d'ambiance (`demo`) disparaissent du site publié dès que
 * `demo` passe à `false`.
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
          <p className="eyebrow eyebrow-centered">Pièce par pièce</p>
          <h2 id="realisations-title" className="mt-5 section-title">
            Quelle pièce allez-vous <em>créer ?</em>
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-[1.02rem] leading-[1.8] text-olive/80">
            Salon, table de famille, cuisine ouverte ou salon d&apos;été : chaque véranda commence
            par l&apos;usage que vous en ferez.
          </p>
        </div>
      </div>

      <div className="mt-10">
        <RoomGallery items={items} />
      </div>

      {hasAmbiance ? (
        <p className="container-page mt-2 text-center text-[0.8rem] text-olive-soft">
          Photos d&apos;ambiance : celles de vos chantiers prendront leur place.
        </p>
      ) : null}
    </section>
  );
}
