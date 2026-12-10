import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const TURNSTILE = "https://challenges.cloudflare.com";

// Seules sources autorisées : le site lui-même, et Cloudflare pour l'anti-robot du devis. Un nouvel
// outil externe (mesure d'audience, carte, vidéo) doit être ajouté ici, sinon il sera bloqué.
// 'unsafe-inline' reste nécessaire aux scripts de Next tant que les pages sont prérendues sans nonce.
const contentSecurityPolicy = [
  "default-src 'self'",
  // 'unsafe-eval' : outils de développement de React, jamais en production.
  `script-src 'self' 'unsafe-inline' ${TURNSTILE}${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  `frame-src ${TURNSTILE}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Sur Vercel seulement : un essai local en http depuis un téléphone resterait possible.
  ...(process.env.VERCEL ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Développement seulement : ouvrir le serveur local depuis un téléphone du même Wi-Fi
  // (http://192.168.1.x:3000). Sans cela, Next bloque ses scripts de développement et la page
  // reste figée (carrousel, barillet, formulaire inactifs).
  allowedDevOrigins: ["192.168.1.*"],
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 750, 828, 1080, 1200, 1920],
  },
  async headers() {
    const rules = [{ source: "/:path*", headers: securityHeaders }];
    // Images du site (logo, photos) : le navigateur les garde une semaine au lieu de les
    // revérifier à chaque page. Si une image est remplacée sous le même nom, un visiteur peut
    // voir l'ancienne jusqu'à une semaine : changer le nom du fichier. Site en ligne seulement :
    // en développement, une image refaite doit s'afficher tout de suite.
    if (process.env.NODE_ENV === "production") {
      rules.push({
        source: "/img/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" },
        ],
      });
    }
    return rules;
  },
};

export default nextConfig;
