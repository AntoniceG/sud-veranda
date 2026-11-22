import { METHODE } from "@/lib/v2/methode";

/** « Votre projet, de A à Z » : quatre étapes reliées par une ligne qui se remplit au défilement. */
export function HomeMethode() {
  return (
    <section id="methode" className="bg-stone py-24 md:py-32" aria-labelledby="methode-title">
      <div className="container-page">
        <div className="reveal max-w-3xl">
          <p className="eyebrow">Votre projet, de A à Z</p>
          <h2 id="methode-title" className="mt-5 section-title">
            Vous rêvez, nous <em>nous occupons du reste.</em>
          </h2>
        </div>

        <ol className="sv-steps mt-16 grid gap-10 lg:grid-cols-4 lg:gap-8">
          <span className="sv-steps__line" aria-hidden />
          {METHODE.map((step, index) => (
            <li
              key={step.title}
              className="reveal relative pl-14 lg:pt-14 lg:pl-0"
              style={{ "--i": index } as React.CSSProperties}
            >
              <span className="sv-step__dot absolute top-0 left-0 lg:top-0" aria-hidden>
                {index + 1}
              </span>
              <h3 className="font-display text-2xl leading-tight text-olive">{step.title}</h3>
              <p className="mt-3 leading-relaxed text-olive-soft">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
