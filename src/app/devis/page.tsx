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
  title: "Devis gratuit",
  description: `Décrivez votre projet de véranda ou d'extension en ${siteConfig.area.region} : ${brand.name} vous rappelle et vous remet un devis détaillé et gratuit.`,
  path: "/devis",
});

export default function QuotePage() {
  const callbackDelay = realValue(promise.callbackDelay);
  const phoneDisplay = realValue(contact.phone.display);

  const nextSteps = [
    { title: "Vous décrivez votre projet", text: "Quatre étapes courtes, sans engagement." },
    {
      title: callbackDelay ? `Nous vous rappelons ${callbackDelay}` : "Nous vous rappelons",
      text: "Pour échanger de vive voix sur votre maison et vos envies.",
    },
    {
      title: "Étude à domicile et devis gratuit",
      text: "Nous venons chez vous, puis nous vous remettons un devis détaillé.",
    },
  ];

  return (
    <V2PageShell hideMobileBar>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Devis gratuit", path: "/devis" },
        ])}
      />
      <section className="bg-stone pt-32 pb-14 md:pt-44 md:pb-20">
        <div className="container-page">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow">Devis gratuit</p>
            <h1 className="mt-5 section-title text-[clamp(2.4rem,6vw,4.6rem)]">
              Parlons de votre <em>projet</em>
            </h1>
            <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-olive/85 md:text-xl">
              Quelques informations suffisent pour que {brand.name} revienne vers vous avec une
              réponse adaptée à votre maison, en {siteConfig.area.region}.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-ivory py-12 md:py-20">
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
                  <span
                    aria-hidden
                    className="w-10 shrink-0 font-display text-3xl text-terracotta italic"
                  >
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
