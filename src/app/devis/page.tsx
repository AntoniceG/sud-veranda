import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { QuoteForm } from "@/components/quote/quote-form";
import { V2PageShell } from "@/components/v2/v2-page-shell";
import { siteConfig } from "@/config/site.config";
import { realValue } from "@/config/site.schema";
import { getProjectTypeOptions } from "@/lib/leads/options";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

const { brand, contact, promise } = siteConfig;

export const metadata: Metadata = pageMetadata({
  title: "Étude gratuite",
  description: `Décrivez votre projet de véranda ou d’extension en ${siteConfig.area.region} : ${brand.name} vous rappelle pour une étude gratuite, puis vous remet un devis détaillé.`,
  path: "/devis",
});

export default function QuotePage() {
  const callbackDelay = realValue(promise.callbackDelay);
  const phoneDisplay = realValue(contact.phone.display);

  const nextSteps = [
    { title: "Vous décrivez votre projet", text: "Trois étapes courtes, sans engagement." },
    {
      title: callbackDelay ? `Nous vous rappelons ${callbackDelay}` : "Nous vous rappelons",
      text: "Pour échanger de vive voix sur votre maison et vos envies.",
    },
    {
      title: "Étude à domicile gratuite",
      text: "Nous venons chez vous, puis nous vous remettons un devis détaillé.",
    },
  ];

  return (
    <V2PageShell hideMobileBar>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Étude gratuite", path: "/devis" },
        ])}
      />
      {/* Le formulaire d'abord : aucune introduction à faire défiler avant la première question. */}
      <section className="bg-ivory pt-24 pb-14 md:pt-32 md:pb-20">
        <h1 className="sr-only">Étude gratuite : décrivez votre projet</h1>
        <div className="container-page grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <QuoteForm
              successHref="/merci"
              projectTypes={getProjectTypeOptions()}
              turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || null}
              callbackDelay={callbackDelay}
              phoneDisplay={phoneDisplay}
              consentNotice={{
                controller: brand.name,
                contactEmail: realValue(contact.email),
                retention: "3 ans maximum après notre dernier échange",
              }}
            />
          </div>

          <aside aria-label="Après votre demande" className="lg:col-span-4">
            <h2 className="font-display text-2xl text-terracotta">Ce qui se passe ensuite</h2>
            <ol className="mt-6 space-y-6">
              {nextSteps.map((item, index) => (
                <li key={item.title} className="flex gap-4">
                  <span aria-hidden className="w-12 shrink-0 font-display text-3xl text-terracotta">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="font-semibold text-olive">{item.title}</p>
                    <p className="mt-1 text-olive-soft">{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </section>
    </V2PageShell>
  );
}
