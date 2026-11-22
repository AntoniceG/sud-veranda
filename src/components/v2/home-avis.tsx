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
    <section className="bg-ivory py-24 md:py-32" aria-labelledby="avis-title">
      <div className="container-page">
        <div className="reveal max-w-3xl">
          <p className="eyebrow">Ils nous ont fait confiance</p>
          <h2 id="avis-title" className="mt-5 section-title">
            La lumière, <em>c&apos;est ce qu&apos;ils racontent.</em>
          </h2>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {items.map((avis, index) => (
            <figure
              key={avis.author}
              className="sv-card reveal flex flex-col p-8"
              style={{ "--i": index, "--card-bg": "var(--stone)" } as React.CSSProperties}
            >
              <Quote size={30} strokeWidth={1.4} className="text-sun" aria-hidden />
              <blockquote className="mt-5 flex-1 font-display text-xl leading-relaxed text-olive">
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
          <p className="mt-6 text-sm text-olive-soft">
            Avis d&apos;exemple : à remplacer par les témoignages de vos clients.
          </p>
        ) : null}
      </div>
    </section>
  );
}
