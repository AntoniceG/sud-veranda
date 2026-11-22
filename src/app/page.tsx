import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { HomeAssurances } from "@/components/v2/home-assurances";
import { HomeAteliers } from "@/components/v2/home-ateliers";
import { HomeAvis } from "@/components/v2/home-avis";
import { HomeCta } from "@/components/v2/home-cta";
import { HomeExpertises } from "@/components/v2/home-expertises";
import { HomeFaq } from "@/components/v2/home-faq";
import { HomeHero } from "@/components/v2/home-hero";
import { HomeIntro } from "@/components/v2/home-intro";
import { HomeMethode } from "@/components/v2/home-methode";
import { HomeRealisations } from "@/components/v2/home-realisations";
import { HomeZone } from "@/components/v2/home-zone";
import { V2PageShell } from "@/components/v2/v2-page-shell";
import { siteConfig } from "@/config/site.config";
import { businessJsonLd, faqJsonLd, pageMetadata, websiteJsonLd } from "@/lib/seo";
import { FAQ } from "@/lib/v2/faq";

export const metadata: Metadata = pageMetadata({
  title: `${siteConfig.brand.name} — Vérandas et extensions de maison en ${siteConfig.area.region}`,
  description: siteConfig.brand.description,
  path: "/",
});

/** Accueil : Hero, Assurances, Réalisations, Intro, Expertises, Ateliers, Méthode, Avis, Zone, FAQ, CTA. */
export default function HomePage() {
  return (
    <V2PageShell overlayHeader>
      <JsonLd data={[businessJsonLd(), websiteJsonLd(), faqJsonLd(FAQ)]} />
      <HomeHero />
      <HomeAssurances />
      <HomeRealisations />
      <HomeIntro />
      <HomeExpertises />
      <HomeAteliers />
      <HomeMethode />
      <HomeAvis />
      <HomeZone />
      <HomeFaq />
      <HomeCta />
    </V2PageShell>
  );
}
