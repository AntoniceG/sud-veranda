import { PhotoImage } from "@/components/v2/photo-image";
import { METHODE, type MethodeStep } from "@/lib/v2/methode";

/**
 * « Votre projet, de A à Z » : quatre étapes en grands chiffres. Une photo en arche reste en place et se
 * fond d'une étape à l'autre au défilement (timelines de vue CSS nommées, voir `.sv-journey` dans
 * site.css) : à gauche sur grand écran, en haut de l'écran, plus petite, sur mobile et tablette. Sans
 * cette fonction, avec « réduire les animations » ou sur un écran trop bas, chaque étape affiche sa
 * propre photo au-dessus de son texte.
 */
export function HomeMethode({ steps = METHODE }: { steps?: readonly MethodeStep[] }) {
  return (
    <section
      id="methode"
      className="sv-journey bg-ivory py-24 md:py-32"
      aria-labelledby="methode-title"
    >
      <div className="container-page">
        <div className="reveal mx-auto max-w-3xl text-center">
          <p className="eyebrow eyebrow-centered">Votre projet, de A à Z</p>
          <h2 id="methode-title" className="mt-5 section-title">
            Vous rêvez, nous <em>nous occupons du reste.</em>
          </h2>
        </div>

        <div className="sv-journey__grid mt-16 md:mt-20">
          {/* Photos collantes (grand écran) : une par étape, empilées, fondues au défilement. */}
          <div className="sv-journey__stage" aria-hidden>
            <div className="sv-arch sv-journey__frame">
              {steps.map((step) => (
                <div key={step.title} className="sv-journey__photo">
                  <PhotoImage
                    slug={step.photo.slug}
                    alt=""
                    widths={[480, 960]}
                    sizes="28rem"
                    objectPosition={step.photo.objectPosition}
                  />
                </div>
              ))}
            </div>
          </div>

          <ol className="sv-journey__steps">
            {steps.map((step, index) => (
              <li key={step.title} className="sv-journey__step">
                <div className="sv-journey__inline sv-arch">
                  <PhotoImage
                    slug={step.photo.slug}
                    alt={step.photo.alt}
                    widths={[480, 960]}
                    sizes="(min-width: 640px) 28rem, 90vw"
                    objectPosition={step.photo.objectPosition}
                  />
                </div>
                <p className="font-display text-[clamp(3.4rem,6vw,5rem)] leading-none font-extrabold text-terracotta">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <span aria-hidden className="mt-4 block h-px w-12 bg-sun" />
                <h3 className="mt-5 font-display text-[clamp(1.7rem,2.6vw,2.2rem)] leading-tight font-bold text-olive">
                  {step.title}
                </h3>
                <p className="mt-4 max-w-md leading-[1.8] text-olive-soft">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
