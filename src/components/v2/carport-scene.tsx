import type { CSSProperties } from "react";
import { PhotoImage } from "@/components/v2/photo-image";
import { SCENE_WIDTHS } from "@/lib/v2/scenes";

const POINTS = [
  {
    title: "Contre le soleil",
    text: "La voiture reste à l'ombre : volant et sièges moins brûlants au retour.",
  },
  {
    title: "Contre les intempéries",
    text: "La pluie, les feuilles et la résine s'arrêtent sur le toit.",
  },
  {
    title: "Assorti à la maison",
    text: "Mêmes lignes et mêmes teintes que la pergola ou les menuiseries.",
  },
] as const;

/**
 * Page « Pergolas et carports » : le carport en grande photo, qui glisse doucement dans son cadre au
 * défilement, puis trois points séparés par de fins filets.
 */
export function CarportScene() {
  return (
    <section className="bg-ivory py-24 md:py-32" aria-labelledby="carport-title">
      <div className="container-page">
        <div className="reveal mx-auto max-w-3xl text-center">
          <p className="eyebrow eyebrow-centered">Le carport</p>
          <h2 id="carport-title" className="mt-5 section-title">
            Et pour la voiture, <em>une place à l&apos;ombre.</em>
          </h2>
        </div>

        <div className="sv-carport sv-parallax mt-12 lg:mt-8">
          <PhotoImage
            slug="carport"
            alt="Carport graphite à toit plat adossé à une maison blanche, berline à l'abri"
            widths={SCENE_WIDTHS}
            sizes="(min-width: 1280px) 76rem, 120vw"
            objectPosition="55% 50%"
          />
        </div>

        <ul className="mt-12 grid gap-8 md:grid-cols-3">
          {POINTS.map((point, i) => (
            <li
              key={point.title}
              className="reveal border-t border-line pt-6 text-center md:text-left"
              style={{ "--i": i } as CSSProperties}
            >
              <h3 className="font-display text-lg font-bold text-olive">{point.title}</h3>
              <p className="mt-2 leading-[1.7] text-olive-soft">{point.text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center text-[0.8rem] text-olive-soft">Image d&apos;illustration.</p>
      </div>
    </section>
  );
}
