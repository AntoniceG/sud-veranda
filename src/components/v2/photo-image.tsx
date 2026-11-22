import type { CSSProperties } from "react";

interface PhotoImageProps {
  /** Nom de base des fichiers fabriqués par `npm run assets:photos` (public/img/photos/<slug>-<largeur>). */
  slug: string;
  alt: string;
  /** Largeurs disponibles pour cette photo (voir design-v2/preparer-les-photos.mjs). */
  widths: readonly number[];
  sizes: string;
  /** Photo au-dessus de la ligne de flottaison : chargée en priorité. */
  priority?: boolean;
  /** Dimensions de la photo d'origine (par défaut 1672 x 941), pour réserver la place avant le chargement. */
  width?: number;
  height?: number;
  /** Point de la photo conservé quand le cadre la recadre, ex. "45% 50%". */
  objectPosition?: string;
  className?: string;
}

const srcSet = (slug: string, widths: readonly number[], format: "avif" | "webp") =>
  widths.map((width) => `/img/photos/${slug}-${width}.${format} ${width}w`).join(", ");

/**
 * Photo préparée à l'avance en AVIF et WebP : le navigateur choisit le bon fichier avec <picture>
 * et le serveur ne recalcule rien (donc pas de next/image ici).
 */
export function PhotoImage({
  slug,
  alt,
  widths,
  sizes,
  priority = false,
  width = 1672,
  height = 941,
  objectPosition,
  className,
}: PhotoImageProps) {
  const largest = Math.max(...widths);
  const style: CSSProperties | undefined = objectPosition ? { objectPosition } : undefined;

  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(slug, widths, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(slug, widths, "webp")} sizes={sizes} />
      <img
        src={`/img/photos/${slug}-${largest}.webp`}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={className}
        style={style}
      />
    </picture>
  );
}
