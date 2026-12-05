import type { NextConfig } from "next";

// CSP volontairement absente : elle dépend de Turnstile (et d'un futur outil de mesure) et sera
// posée avant le lancement chez le client.
const securityHeaders = [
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
