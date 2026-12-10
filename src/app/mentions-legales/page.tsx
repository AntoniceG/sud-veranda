import type { Metadata } from "next";
import type { ReactNode } from "react";
import { V2PageShell } from "@/components/v2/v2-page-shell";
import { siteConfig } from "@/config/site.config";
import { isTodo } from "@/config/site.schema";
import { pageMetadata } from "@/lib/seo";

const { brand, contact, legal } = siteConfig;

export const metadata: Metadata = pageMetadata({
  title: "Mentions légales",
  description: `Mentions légales du site ${brand.name} : éditeur, hébergeur, données personnelles et cookies.`,
  path: "/mentions-legales",
});

/** Valeur de la config ; une donnée encore à compléter s'affiche en surligné (jamais en production). */
function Value({ children }: { children: string }) {
  if (isTodo(children)) {
    return (
      <mark className="rounded bg-sun/40 px-1.5 py-0.5 text-olive">
        À compléter : {children.replace("TODO_", "")}
      </mark>
    );
  }
  return <>{children}</>;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl text-terracotta md:text-3xl">{title}</h2>
      <div className="mt-4 space-y-3 leading-relaxed text-olive/90">{children}</div>
    </section>
  );
}

export default function LegalPage() {
  const identifierLabel =
    isTodo(legal.siret) || legal.siret.replace(/\s/g, "").length === 14 ? "SIRET" : "SIREN";
  const address = contact.address;

  return (
    <V2PageShell hideMobileBar>
      <section className="bg-stone pt-32 pb-12 md:pt-44 md:pb-16">
        <div className="container-page">
          <p className="eyebrow">Informations légales</p>
          <h1 className="mt-5 section-title text-[clamp(2.4rem,6vw,4.4rem)]">
            Mentions <em>légales</em>
          </h1>
        </div>
      </section>

      <div className="container-page max-w-3xl pb-24">
        <Section title="Éditeur du site">
          <p>
            <strong>{brand.name}</strong> — <Value>{brand.legalName}</Value>
          </p>
          <p>
            Forme juridique : <Value>{legal.legalForm}</Value>
            {legal.capital ? (
              <>
                {" "}
                · Capital : <Value>{legal.capital}</Value>
              </>
            ) : null}
          </p>
          <p>
            {identifierLabel} : <Value>{legal.siret}</Value>
          </p>
          {legal.registration ? (
            <p>
              Immatriculation : <Value>{legal.registration}</Value>
            </p>
          ) : null}
          {legal.vat ? (
            <p>
              TVA intracommunautaire : <Value>{legal.vat}</Value>
            </p>
          ) : null}
          {legal.headOffice ? (
            <p>
              Siège social : <Value>{legal.headOffice}</Value>
            </p>
          ) : address ? (
            <p>
              Siège : <Value>{address.street}</Value>, <Value>{address.postalCode}</Value>{" "}
              <Value>{address.city}</Value>
            </p>
          ) : null}
          <p>
            Contact : <Value>{contact.email}</Value> · <Value>{contact.phone.display}</Value>
          </p>
          <p>
            Directeur de la publication : <Value>{legal.publicationDirector}</Value>
          </p>
          {legal.insurer ? (
            <p>
              Assurance décennale : <Value>{legal.insurer}</Value>
            </p>
          ) : null}
        </Section>

        <Section title="Hébergeur">
          <p>
            {legal.host.name}, {legal.host.address}.{" "}
            <a href={legal.host.website} className="text-terracotta underline underline-offset-4">
              {legal.host.website}
            </a>
          </p>
        </Section>

        {legal.mediator ? (
          <Section title="Médiation de la consommation">
            <p>
              Conformément au Code de la consommation, vous pouvez recourir gratuitement au
              médiateur : <Value>{legal.mediator.name}</Value> (<Value>{legal.mediator.url}</Value>
              ).
            </p>
          </Section>
        ) : null}

        <Section title="Données personnelles">
          <p>
            Les informations saisies dans le formulaire de devis (projet, code postal, nom,
            téléphone, e-mail) servent uniquement à vous rappeler et à établir votre devis. Elles
            sont conservées 3 ans maximum après notre dernier échange et ne sont jamais revendues.
          </p>
          <p>
            Pour limiter les envois abusifs, une empreinte chiffrée de votre adresse IP est
            conservée 48 heures au plus.
          </p>
          <p>
            Vous disposez d’un droit d’accès, de rectification, d’effacement et d’opposition en nous
            écrivant à <Value>{contact.email}</Value>. Vous pouvez aussi saisir la CNIL (cnil.fr).
          </p>
        </Section>

        <Section title="Cookies">
          <p>
            Ce site n’utilise aucun cookie publicitaire ni outil de mesure d’audience. Il mémorise
            seulement, dans la session de votre navigateur, la provenance de votre visite et vos
            premières réponses au devis, pour vous éviter de les ressaisir ; ces informations
            disparaissent à la fermeture de l’onglet.
          </p>
        </Section>

        <Section title="Propriété intellectuelle">
          <p>
            Les textes, images, logos et illustrations de ce site sont la propriété de {brand.name}{" "}
            ou de leurs auteurs. Toute reproduction sans autorisation est interdite.
          </p>
        </Section>
      </div>
    </V2PageShell>
  );
}
