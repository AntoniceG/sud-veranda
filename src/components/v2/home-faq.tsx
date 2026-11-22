import { FAQ } from "@/lib/v2/faq";

/** FAQ en balises <details> natives (accessibles sans JavaScript) ; les données structurées sont posées par la page. */
export function HomeFaq() {
  return (
    <section id="faq" className="bg-ivory py-24 md:py-32" aria-labelledby="faq-title">
      <div className="container-page grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="reveal eyebrow">Questions fréquentes</p>
          <h2
            id="faq-title"
            className="reveal mt-5 section-title"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            Vous vous <em>demandez</em> peut-être…
          </h2>
        </div>

        <div className="sv-faq reveal lg:col-span-8" style={{ "--i": 2 } as React.CSSProperties}>
          {FAQ.map((item, index) => (
            <details key={item.question} name="faq" open={index === 0}>
              <summary>{item.question}</summary>
              <p className="max-w-3xl pb-6 leading-relaxed text-olive-soft">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
