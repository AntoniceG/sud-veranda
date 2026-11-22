import Image from "next/image";
import { siteConfig } from "@/config/site.config";
import { cn } from "@/lib/utils";

interface LogoProps {
  /** `clair` : texte terracotta, pour fond ivoire. `sombre` : texte ivoire, pour fond olive ou photo. */
  variant: "clair" | "sombre";
  /** `sm` (360 px) pour l'en-tête et le pied de page, `lg` (900 px) pour les grands emplacements. */
  size?: "sm" | "lg";
  priority?: boolean;
  /** Logo purement décoratif (second exemplaire superposé) : masqué aux lecteurs d'écran. */
  decorative?: boolean;
  className?: string;
}

const DIMENSIONS = { sm: { width: 360, height: 222 }, lg: { width: 900, height: 555 } } as const;

/**
 * Logo en deux calques empilés (le soleil, puis le texte), fabriqués par
 * design-v2/preparer-le-logo.mjs à partir des fichiers du client. Le soleil est le rond jaune du badge
 * « 10 ans » de la signature des engagements : il passe derrière les lettres, qui le tronquent.
 */
export function Logo({ variant, size = "sm", priority, decorative = false, className }: LogoProps) {
  const { width, height } = DIMENSIONS[size];
  const suffix = size === "sm" ? "-sm" : "";

  return (
    <span
      className={cn("sv-logo", className)}
      data-variant={variant}
      aria-hidden={decorative ? true : undefined}
    >
      <Image
        src={`/img/logo/soleil${suffix}.webp`}
        alt=""
        aria-hidden
        width={width}
        height={height}
        priority={priority}
        unoptimized
      />
      <Image
        src={`/img/logo/${variant}-texte${suffix}.webp`}
        alt={decorative ? "" : `${siteConfig.brand.name} — ${siteConfig.brand.tagline}`}
        width={width}
        height={height}
        priority={priority}
        unoptimized
      />
    </span>
  );
}
