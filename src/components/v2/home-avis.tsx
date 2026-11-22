import { Quote } from "lucide-react";
import { SectionOrnament } from "@/components/v2/section-ornament";
import { AVIS, GOOGLE_RATING } from "@/lib/v2/avis";
import { showPlaceholders } from "@/lib/v2/placeholders";

const STAR_PATH = "M12 2.6l2.9 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17.3 6 20.7l1.3-6.6L2.4 9.5l6.7-.8z";

/** Cinq étoiles dont la dernière est remplie à la hauteur du reste (4,2 sur 5). */
function Stars({ score }: { score: number }) {
  return (
    <span className="inline-flex gap-1" role="img" aria-label={`Note de ${score} sur 5`}>
      {Array.from({ length: 5 }, (_, index) => {
        const fill = Math.max(0, Math.min(1, score - index));
        const id = `star-${index}`;
        return (
          <svg key={id} viewBox="0 0 24 24" className="size-5" aria-hidden>
            <defs>
              <linearGradient id={id}>
                <stop offset={`${fill * 100}%`} stopColor="#E4B342" />
                <stop offset={`${fill * 100}%`} stopColor="#E4B342" stopOpacity=".22" />
              </linearGradient>
            </defs>
            <path d={STAR_PATH} fill={`url(#${id})`} />
          </svg>
        );
      })}
    </span>
  );
}

/**
 * Avis : note et trois avis d'exemple. Toute la section est propre à la maquette : elle disparaît du
 * site publié dès que `demo` passe à `false`.
 */
export function HomeAvis() {
  if (!showPlaceholders) return null;
  const score = GOOGLE_RATING.score.toLocaleString("fr-FR");

  return (
    <section className="relative bg-stone py-24 md:py-32" aria-labelledby="avis-title">
      <SectionOrnament />
      <div className="container-page">
        <div className="reveal mx-auto max-w-3xl text-center">
          <p className="eyebrow eyebrow-centered">Ils nous ont fait confiance</p>
          <h2 id="avis-title" className="mt-5 section-title">
            La lumière, <em>c&apos;est ce qu&apos;ils racontent.</em>
          </h2>
        </div>

        <div className="reveal mx-auto mt-12 flex w-fit flex-wrap items-center justify-center gap-x-6 gap-y-3 rounded-full border border-line bg-ivory px-8 py-4">
          <span className="flex items-baseline gap-2">
            <span className="font-display text-[2.4rem] leading-none font-medium text-terracotta">
              {score}
            </span>
            <span className="text-sm text-olive-soft">/ 5</span>
          </span>
          <Stars score={GOOGLE_RATING.score} />
          <span className="text-sm text-olive">{GOOGLE_RATING.count} avis clients</span>
        </div>

        {/* Carrousel à défilement tactile (avec accroche) en dessous de 1024 px, trois colonnes au-delà. */}
        <div className="reveal mt-14">
          <div className="sv-avis" role="region" aria-label="Avis clients">
            {AVIS.map((avis) => (
              <figure
                key={avis.theme}
                className="sv-card flex flex-col p-7 md:p-9"
                style={{ "--card-bg": "var(--ivory)" } as React.CSSProperties}
              >
                <Quote size={26} strokeWidth={1.3} className="text-sun" aria-hidden />
                <blockquote className="mt-5 flex-1">
                  <p className="font-display text-[1.3rem] leading-snug font-medium text-olive">
                    {avis.theme}
                  </p>
                  <p className="mt-3 leading-[1.75] text-olive-soft">{avis.text}</p>
                </blockquote>
                <figcaption className="mt-7 border-t border-line pt-4 text-[0.78rem] text-olive-soft">
                  Avis d&apos;exemple · {avis.project}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
        <p className="mt-8 text-center text-[0.8rem] text-olive-soft">
          Note et avis d&apos;exemple : à remplacer par la vraie note et des témoignages repris avec
          l&apos;accord de leurs auteurs.
        </p>
      </div>
    </section>
  );
}
