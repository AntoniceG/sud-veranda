import Image from "next/image";
import type { CSSProperties } from "react";
import { siteConfig } from "@/config/site.config";
import { cn } from "@/lib/utils";

interface LogoProps {
  /** `clair` : texte terracotta, pour fond ivoire. `sombre` : texte ivoire, pour fond olive ou photo. */
  variant: "clair" | "sombre";
  /** `sm` (360 px) pour l'en-tête et le pied de page, `lg` (900 px) pour les grands emplacements. */
  size?: "sm" | "lg";
  /** Le soleil respire : les trois arcs s'allument l'un après l'autre (voir site.css). */
  animated?: boolean;
  priority?: boolean;
  /** Logo purement décoratif (second exemplaire superposé) : masqué aux lecteurs d'écran. */
  decorative?: boolean;
  className?: string;
}

const DIMENSIONS = { sm: { width: 360, height: 222 }, lg: { width: 900, height: 555 } } as const;

/**
 * Logo en calques empilés (trois arcs du soleil + texte), fabriqués par
 * design-v2/preparer-le-logo.mjs à partir des fichiers du client. Les calques sont séparés pour
 * pouvoir animer le soleil sans toucher au nom.
 */
export function Logo({
  variant,
  size = "sm",
  animated = false,
  priority,
  decorative = false,
  className,
}: LogoProps) {
  const { width, height } = DIMENSIONS[size];
  const suffix = size === "sm" ? "-sm" : "";
  const base = `/img/logo/${variant}`;

  return (
    <span
      className={cn("sv-logo", className)}
      data-animated={animated ? "" : undefined}
      aria-hidden={decorative ? true : undefined}
    >
      {/* Les arcs d'abord : en tournant, ils passent derrière les lettres. */}
      {[1, 2, 3].map((arc) => (
        <Image
          key={arc}
          src={`${base}-soleil-${arc}${suffix}.webp`}
          alt=""
          aria-hidden
          width={width}
          height={height}
          priority={priority}
          unoptimized
          className="sv-sun"
          style={{ "--arc": arc - 1 } as CSSProperties}
        />
      ))}
      <Image
        src={`${base}-texte${suffix}.webp`}
        alt={decorative ? "" : `${siteConfig.brand.name} — ${siteConfig.brand.tagline}`}
        width={width}
        height={height}
        priority={priority}
        unoptimized
      />
    </span>
  );
}
