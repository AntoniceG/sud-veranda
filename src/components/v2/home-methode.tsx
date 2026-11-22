import { METHODE } from "@/lib/v2/methode";

/** « Votre projet, de A à Z » : quatre étapes reliées par une ligne qui se remplit au défilement. */
export function HomeMethode() {
  return (
    <section id="methode" className="bg-ivory py-24 md:py-36" aria-labelledby="methode-title">
      <div className="container-page">
        <div className="reveal mx-auto max-w-3xl text-center">
          <p className="eyebrow eyebrow-centered">Votre projet, de A à Z</p>
          <h2 id="methode-title" className="mt-5 section-title">
            Vous rêvez, nous <em>nous occupons du reste.</em>
          </h2>
        </div>

        <ol className="sv-steps mt-20 grid gap-12 lg:grid-cols-4 lg:gap-10">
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
              <h3 className="font-display text-[1.45rem] leading-tight font-medium text-olive">
                {step.title}
              </h3>
              <p className="mt-3 leading-[1.75] text-olive-soft">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
