import { PhotoImage } from "@/components/v2/photo-image";
import { SectionOrnament } from "@/components/v2/section-ornament";
import { BUILD_STEPS, SCENE_WIDTHS } from "@/lib/v2/scenes";

/** Recadrage sur mobile : la future véranda est à droite du centre. */
const POSITION = "66% 50%";

/**
 * Page « Extensions bois » : de la terrasse à la pièce. La photo reste à l'écran et, au fil du
 * défilement, un volet bordé d'un filet doré dévoile la charpente puis la véranda terminée (timeline de
 * vue `--build`, voir `.sv-build` dans services.css). Un volet et non un fondu : les trois images ne se
 * superposent pas au pixel, aucune fenêtre n'apparaît ainsi en double. Sans cette fonction, avec
 * « réduire les animations » ou sur un écran très bas, les trois photos se suivent avec leur texte.
 */
export function BuildSequence() {
  return (
    <section className="sv-build relative bg-stone" aria-labelledby="build-title">
      <SectionOrnament />
      <div className="sv-build__track">
        <div className="sv-build__sticky container-page">
          <div className="text-center">
            <p className="eyebrow eyebrow-centered">De la terrasse à la pièce</p>
            <h2 id="build-title" className="mt-4 section-title">
              Regardez votre pièce <em>prendre forme.</em>
            </h2>
          </div>

          <div className="sv-build__stage" aria-hidden>
            {BUILD_STEPS.map((step) => (
              <div key={step.slug} className="sv-build__layer">
                <PhotoImage
                  slug={step.slug}
                  alt=""
                  widths={SCENE_WIDTHS}
                  sizes="(min-width: 1280px) 76rem, 120vw"
                  objectPosition={POSITION}
                />
              </div>
            ))}
            <span className="sv-build__edge" />
            <span className="sv-build__edge" />
          </div>

          <ol className="sv-build__steps">
            {BUILD_STEPS.map((step, i) => (
              <li key={step.slug} className="sv-build__step">
                <div className="sv-build__inline">
                  <PhotoImage
                    slug={step.slug}
                    alt={step.alt}
                    widths={SCENE_WIDTHS}
                    sizes="(min-width: 768px) 26rem, 100vw"
                    objectPosition={POSITION}
                  />
                </div>
                <p className="sv-build__num">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 font-display text-[1.25rem] font-bold text-olive">
                  {step.title}
                </h3>
                <p className="mx-auto mt-2 max-w-md leading-[1.7] text-olive-soft">{step.text}</p>
              </li>
            ))}
          </ol>

          <p className="text-center text-[0.8rem] text-olive-soft">Images d&apos;illustration.</p>
        </div>
      </div>
    </section>
  );
}
