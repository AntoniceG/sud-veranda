import { AvisCarousel } from "@/components/v2/avis-carousel";
import { SectionOrnament } from "@/components/v2/section-ornament";
import { Stars } from "@/components/v2/stars";
import { AVIS, GOOGLE_RATING } from "@/lib/v2/avis";

/** Avis : la note de la fiche Google, puis les avis de clients en carrousel. */
export function HomeAvis() {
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
            <span className="font-display text-[2.4rem] leading-none font-bold text-terracotta">
              {score}
            </span>
            <span className="text-sm text-olive-soft">/ 5</span>
          </span>
          <Stars score={GOOGLE_RATING.score} />
          <span className="text-sm text-olive">{GOOGLE_RATING.count} avis Google</span>
        </div>

        <div className="reveal mt-14">
          <AvisCarousel avis={AVIS} googleUrl={GOOGLE_RATING.url} />
        </div>
      </div>
    </section>
  );
}
