import type { CSSProperties } from "react";
import { PhotoImage } from "@/components/v2/photo-image";
import { SectionOrnament } from "@/components/v2/section-ornament";
import { SequenceWarmup } from "@/components/v2/sequence-warmup";
import { SCENE_WIDTHS, type Sequence } from "@/lib/v2/scenes";

/** Part de la course du défilement (en %) sur laquelle se répartissent les volets. */
const START = 14;
const SPAN = 72;

const range = (from: number, to: number) =>
  ({ "--from": `${from.toFixed(1)}%`, "--to": `${to.toFixed(1)}%` }) as CSSProperties;

/**
 * Une même vue qui évolue au défilement (construction d'une extension, positions d'une pergola) : la
 * photo reste à l'écran et un volet bordé d'un filet doré dévoile l'état suivant (timeline de vue
 * `--build`, voir `.sv-build` dans services.css). Un volet et non un fondu : les images ne se
 * superposent pas toujours au pixel, aucune fenêtre n'apparaît ainsi en double. Sans cette fonction,
 * avec « réduire les animations » ou sur un écran très bas, les photos se suivent avec leur texte.
 */
export function ScrollSequence({ sequence }: { sequence: Sequence }) {
  const { id, eyebrow, title, objectPosition, ratio, steps } = sequence;
  const segment = SPAN / (steps.length - 1);
  /** Milieu du volet qui mène à l'étape `k` : c'est là que le texte change. */
  const middle = (k: number) => START + segment * (k - 0.5);
  const wipe = (k: number) => range(middle(k) - segment * 0.4, middle(k) + segment * 0.4);

  return (
    <section
      className="sv-build relative bg-stone"
      aria-labelledby={`${id}-title`}
      style={{ "--steps": steps.length, "--ratio": ratio } as CSSProperties}
    >
      <SectionOrnament />
      <SequenceWarmup />
      <div className="sv-build__track">
        <div className="sv-build__sticky container-page">
          <div className="text-center">
            <p className="eyebrow eyebrow-centered">{eyebrow}</p>
            <h2 id={`${id}-title`} className="mt-4 section-title">
              {title.debut} <em>{title.fin}</em>
            </h2>
          </div>

          <div className="sv-build__stage" aria-hidden>
            {steps.map((step, i) => (
              <div key={step.slug} className="sv-build__layer" style={i ? wipe(i) : undefined}>
                <div className="sv-build__photo">
                  <PhotoImage
                    slug={step.slug}
                    alt=""
                    widths={SCENE_WIDTHS}
                    sizes="(min-width: 1280px) 76rem, 120vw"
                    objectPosition={objectPosition}
                  />
                </div>
              </div>
            ))}
            {steps.slice(1).map((step, i) => (
              <span key={step.slug} className="sv-build__edge" style={wipe(i + 1)} />
            ))}
          </div>

          <ol className="sv-build__steps">
            {steps.map((step, i) => (
              <li
                key={step.slug}
                className="sv-build__step"
                style={range(i === 0 ? 0 : middle(i), i === steps.length - 1 ? 100 : middle(i + 1))}
              >
                <div className="sv-build__inline">
                  <PhotoImage
                    slug={step.slug}
                    alt={step.alt}
                    widths={SCENE_WIDTHS}
                    sizes="(min-width: 768px) 26rem, 100vw"
                    objectPosition={objectPosition}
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

          <p className="text-center text-[0.8rem] text-olive-soft">Images d’illustration.</p>
        </div>
      </div>
    </section>
  );
}
