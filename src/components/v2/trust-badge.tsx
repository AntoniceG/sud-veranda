import type { CSSProperties } from "react";
import { PhotoImage } from "@/components/v2/photo-image";
import { cn } from "@/lib/utils";

/** Dimensions du badge détouré (design-v2/photos-source/badge-50-ans.png). */
const BADGE_SIZE = { width: 1140, height: 524 } as const;
const WIDTHS = [320, 640, 1140] as const;
const ALT = "50 ans d'expérience, fabrication 100 % française";

/**
 * Badge de confiance « 50 ans d'expérience · Fabrication 100 % française » : le visuel fourni par le
 * client, détouré (aucun fond). Deux fichiers, fabriqués par design-v2/preparer-les-photos.mjs (suffixe
 * `-v<n>` : nom changé à chaque nouvelle version, cache navigateur) : `badge-50-ans` (l'original, texte
 * terracotta, sur fond ivoire) et `badge-50-ans-clair` (texte ivoire, pour la photo du hero ; carte et
 * trait jaune inchangés). Les deux gardent le liseré blanc entre le bleu et le rouge de la carte.
 *
 * - `hero` : en bas à droite du hero (grand écran), version claire.
 * - `header` : au milieu de l'en-tête, entre le logo et le menu (mobile et tablette). Sur la photo
 *   (`overlay`), la version claire, qui laisse place à l'original quand l'en-tête devient ivoire, comme
 *   le logo.
 */
export function TrustBadge({
  variant,
  overlay = false,
  className,
  style,
}: {
  variant: "hero" | "header";
  /** En-tête posé sur la photo du hero (page d'accueil). */
  overlay?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const sizes = variant === "hero" ? "20rem" : "7rem";
  const layer = (slug: string, decorative = false) => (
    <span className="sv-trust__layer" aria-hidden={decorative ? true : undefined}>
      <PhotoImage
        slug={slug}
        alt={decorative ? "" : ALT}
        widths={WIDTHS}
        sizes={sizes}
        width={BADGE_SIZE.width}
        height={BADGE_SIZE.height}
      />
    </span>
  );

  return (
    <div className={cn("sv-trust", className)} style={style} data-variant={variant}>
      {variant === "hero" ? layer("badge-50-ans-clair-v3") : layer("badge-50-ans-v2")}
      {variant === "header" && overlay ? layer("badge-50-ans-clair-v3", true) : null}
    </div>
  );
}
