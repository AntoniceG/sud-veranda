import type { Metadata } from "next";
import { env } from "@/config/env";
import { siteConfig } from "@/config/site.config";
import { realValue } from "@/config/site.schema";

export const SHARE_IMAGE = {
  url: "/partage.jpg",
  width: 1200,
  height: 630,
  alt: `${siteConfig.brand.name} — ${siteConfig.brand.tagline}`,
} as const;

export function absoluteUrl(path: string): string {
  return `${env.siteUrl}${path === "/" ? "" : path}`;
}

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  /** Page à ne jamais proposer dans Google (remerciement…). */
  noindex?: boolean;
}

/** Titre, description, canonical, Open Graph et Twitter d'une page. */
export function pageMetadata({ title, description, path, noindex }: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const fullTitle = `${title} | ${siteConfig.brand.name}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    // Hors production (maquette, aperçus), tout est noindex ; sinon seules les pages `noindex` le sont.
    ...(noindex || !env.isProduction ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: siteConfig.brand.name,
      locale: "fr_FR",
      type: "website",
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [SHARE_IMAGE.url],
    },
  };
}

type JsonLdObject = Record<string, unknown>;

/** Entreprise locale (schema.org GeneralContractor) : une seule fois, sur l'accueil. */
export function businessJsonLd(): JsonLdObject {
  const { brand, contact, area } = siteConfig;
  const phone = realValue(contact.phone.e164);
  const email = realValue(contact.email);
  const street = realValue(contact.address?.street);
  const postalCode = realValue(contact.address?.postalCode);
  const googleBusinessUrl = realValue(contact.googleBusinessUrl);

  return {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    "@id": `${absoluteUrl("/")}#entreprise`,
    name: brand.name,
    description: brand.description,
    url: absoluteUrl("/"),
    image: absoluteUrl(SHARE_IMAGE.url),
    logo: absoluteUrl("/img/logo/sud-veranda/logo-clair.png"),
    slogan: brand.tagline,
    ...(phone ? { telephone: phone } : {}),
    ...(email ? { email } : {}),
    ...(street && postalCode && contact.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: street,
            postalCode,
            addressLocality: contact.address.city,
            addressCountry: "FR",
          },
        }
      : {}),
    areaServed: [
      ...area.departments.map((name) => ({ "@type": "AdministrativeArea", name })),
      ...area.priorityCities.map((name) => ({ "@type": "City", name })),
    ],
    knowsAbout: siteConfig.services.map((service) => service.title),
    ...(googleBusinessUrl ? { sameAs: [googleBusinessUrl] } : {}),
  };
}

export function websiteJsonLd(): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.brand.name,
    url: absoluteUrl("/"),
    inLanguage: "fr-FR",
  };
}

export function faqJsonLd(
  items: ReadonlyArray<{ question: string; answer: string }>,
): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function breadcrumbJsonLd(
  items: ReadonlyArray<{ name: string; path: string }>,
): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
