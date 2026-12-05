import { siteConfig } from "@/config/site.config";
import { cn } from "@/lib/utils";

interface LogoProps {
  /** `clair` : texte terracotta, pour fond ivoire. `sombre` : texte ivoire, pour fond olive ou photo. */
  variant: "clair" | "sombre";
  priority?: boolean;
  /** Logo purement décoratif (second exemplaire superposé) : masqué aux lecteurs d'écran. */
  decorative?: boolean;
  className?: string;
}

/** Dimensions du logo du client sans marge (public/img/logo/sud-veranda/logo-*.svg). */
export const LOGO_SIZE = { width: 3422, height: 763 } as const;
const WIDTHS = [480, 960] as const;

/**
 * Logo du client : la véranda dessinée et son soleil, « Sud Veranda » et la signature. Les SVG fournis
 * contiennent une grande image ; le site sert les versions allégées fabriquées par
 * `npm run assets:logo` (design-v2/preparer-le-logo.mjs).
 */
export function Logo({ variant, priority, decorative = false, className }: LogoProps) {
  const file = (width: number) => `/img/logo/sud-veranda/logo-${variant}-${width}.webp`;
  return (
    <span
      className={cn("sv-logo", className)}
      data-variant={variant}
      aria-hidden={decorative ? true : undefined}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- fichiers déjà optimisés, servis tels quels */}
      <img
        src={file(WIDTHS[1])}
        srcSet={WIDTHS.map((w) => `${file(w)} ${w}w`).join(", ")}
        sizes="(min-width: 1280px) 13rem, (min-width: 1024px) 10rem, 9.6rem"
        alt={decorative ? "" : `${siteConfig.brand.name} — ${siteConfig.brand.tagline}`}
        width={LOGO_SIZE.width}
        height={LOGO_SIZE.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
      />
    </span>
  );
}
