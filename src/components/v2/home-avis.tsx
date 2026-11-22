import { ArrowUpRight, Quote } from "lucide-react";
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
 * Avis : la note Google de l'entreprise (chiffres réels, à actualiser) et trois résumés de bons
 * avis. Les résumés sont masqués sur le site publié dès que `demo` passe à `false`.
 */
export function HomeAvis() {
  const showSummaries = showPlaceholders;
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

        <a
          href={GOOGLE_RATING.url}
          target="_blank"
          rel="noopener noreferrer"
          className="reveal mx-auto mt-12 flex w-fit flex-wrap items-center justify-center gap-x-6 gap-y-3 rounded-full border border-line bg-ivory px-8 py-4 transition-colors hover:border-sun"
        >
          <span className="flex items-baseline gap-2">
            <span className="font-display text-[2.4rem] leading-none font-medium text-terracotta">
              {score}
            </span>
            <span className="text-sm text-olive-soft">/ 5</span>
          </span>
          <Stars score={GOOGLE_RATING.score} />
          <span className="flex items-center gap-1.5 text-sm text-olive">
            {GOOGLE_RATING.count} avis Google
            <ArrowUpRight size={15} className="text-terracotta" aria-hidden />
          </span>
        </a>

        {showSummaries ? (
          <>
            <div className="mt-14 grid gap-6 lg:grid-cols-3 lg:gap-8">
              {AVIS.map((avis, index) => (
                <figure
                  key={avis.theme}
                  className="sv-card reveal flex flex-col p-8 md:p-9"
                  style={{ "--i": index, "--card-bg": "var(--ivory)" } as React.CSSProperties}
                >
                  <Quote size={26} strokeWidth={1.3} className="text-sun" aria-hidden />
                  <blockquote className="mt-5 flex-1">
                    <p className="font-display text-[1.3rem] leading-snug font-medium text-olive">
                      {avis.theme}
                    </p>
                    <p className="mt-3 leading-[1.75] text-olive-soft">{avis.text}</p>
                  </blockquote>
                  <figcaption className="mt-7 border-t border-line pt-4 text-[0.78rem] text-olive-soft">
                    Résumé d&apos;un avis Google · {avis.project}
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-8 text-center text-[0.8rem] text-olive-soft">
              Résumés d&apos;avis publiés sur Google : à remplacer par des témoignages repris avec
              l&apos;accord de leurs auteurs.
            </p>
          </>
        ) : null}
      </div>
    </section>
  );
}
