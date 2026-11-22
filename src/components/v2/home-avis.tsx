import { Quote } from "lucide-react";
import { AVIS } from "@/lib/v2/avis";
import { showPlaceholders } from "@/lib/v2/placeholders";

/**
 * Avis clients. Les avis fictifs (`fictif: true`) ne s'affichent que sur la maquette ou un aperçu
 * privé : ils disparaissent du site publié dès que `demo` passe à `false`.
 */
export function HomeAvis() {
  const items = AVIS.filter((avis) => !avis.fictif || showPlaceholders);
  if (items.length === 0) return null;
  const hasExamples = items.some((avis) => avis.fictif);

  return (
    <section className="bg-stone py-24 md:py-36" aria-labelledby="avis-title">
      <div className="container-page">
        <div className="reveal mx-auto max-w-3xl text-center">
          <p className="eyebrow eyebrow-centered">Ils nous ont fait confiance</p>
          <h2 id="avis-title" className="mt-5 section-title">
            La lumière, <em>c&apos;est ce qu&apos;ils racontent.</em>
          </h2>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-3 lg:gap-8">
          {items.map((avis, index) => (
            <figure
              key={avis.author}
              className="sv-card reveal flex flex-col p-8 md:p-9"
              style={{ "--i": index, "--card-bg": "var(--ivory)" } as React.CSSProperties}
            >
              <Quote size={28} strokeWidth={1.3} className="text-sun" aria-hidden />
              <blockquote className="mt-5 flex-1 font-display text-[1.25rem] leading-[1.6] text-olive">
                {avis.text}
              </blockquote>
              <figcaption className="mt-7 border-t border-line pt-5 text-sm">
                <span className="font-semibold text-olive">{avis.author}</span>
                <span className="text-olive-soft">
                  {" "}
                  · {avis.place} · {avis.project}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        {hasExamples ? (
          <p className="mt-8 text-center text-[0.8rem] text-olive-soft">
            Avis d&apos;exemple : à remplacer par les témoignages de vos clients.
          </p>
        ) : null}
      </div>
    </section>
  );
}
