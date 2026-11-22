import { z } from "zod";

const siteUrl = z.url().parse(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");

export const env = {
  /** `true` uniquement au lancement chez le client (SITE_ENV=production) : indexation + config sans todo(). */
  isProduction: process.env.SITE_ENV === "production",
  /**
   * `true` sur le site réellement publié (Vercel pose `VERCEL_ENV=production` sur la branche
   * principale), même sans `SITE_ENV=production`. Sert à masquer les contenus fictifs une fois
   * la maquette transformée en site client (voir `showPlaceholders` dans lib/v2/placeholders.ts).
   */
  isPublicDeployment:
    process.env.SITE_ENV === "production" || process.env.VERCEL_ENV === "production",
  siteUrl: siteUrl.replace(/\/$/, ""),
} as const;
