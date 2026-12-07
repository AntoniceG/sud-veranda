import { AvisCarousel } from "@/components/v2/avis-carousel";
import { SectionOrnament } from "@/components/v2/section-ornament";
import { AVIS, GOOGLE_RATING } from "@/lib/v2/avis";

/** Avis : la note de la fiche Google, puis les avis de clients en carrousel. */
export function HomeAvis() {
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

        <AvisCarousel avis={AVIS} rating={GOOGLE_RATING} />
      </div>
    </section>
  );
}
