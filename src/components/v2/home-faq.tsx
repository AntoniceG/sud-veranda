import { FaqBarrel } from "@/components/v2/faq-barrel";
import { FaqTabs } from "@/components/v2/faq-tabs";
import { SectionOrnament } from "@/components/v2/section-ornament";
import { FAQ } from "@/lib/v2/faq";

/**
 * FAQ.
 * - Grand écran : les questions à gauche, la réponse dans un panneau à droite (faq-tabs.tsx), sous le
 *   titre de la section.
 * - Tablette (et grand écran sans JavaScript) : balises <details> natives, toutes fermées au départ, à
 *   droite du titre.
 * - Mobile : barillet de questions qu'on fait tourner au doigt (faq-barrel.tsx).
 * Les données structurées sont posées par la page.
 */
export function HomeFaq() {
  return (
    <section id="faq" className="relative bg-stone py-24 md:py-36" aria-labelledby="faq-title">
      <SectionOrnament />
      <div className="sv-faq-layout container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="sv-faq-head lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <p className="reveal eyebrow">La véranda en {FAQ.length} questions</p>
            <h2
              id="faq-title"
              className="reveal mt-5 section-title"
              style={{ "--i": 1 } as React.CSSProperties}
            >
              Vous vous <em>demandez</em> peut-être…
            </h2>
            <p
              className="reveal mt-6 max-w-sm leading-[1.75] text-olive-soft"
              style={{ "--i": 2 } as React.CSSProperties}
            >
              Démarches, performances, aménagement : les réponses aux questions que l&apos;on nous
              pose le plus avant un projet.
            </p>
          </div>
        </div>

        <div className="sv-faq lg:col-span-8">
          {FAQ.map((item) => (
            <details key={item.question} name="faq">
              <summary>{item.question}</summary>
              <p className="max-w-3xl pb-6 leading-[1.8] text-olive-soft">{item.answer}</p>
            </details>
          ))}
        </div>

        <FaqTabs items={FAQ} />

        <div className="sv-faq-mobile">
          <FaqBarrel items={FAQ} />
        </div>
      </div>
    </section>
  );
}
