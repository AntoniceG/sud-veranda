import Image from "next/image";
import { siteConfig } from "@/config/site.config";
import { CORSICA_PATH, FRANCE_PATH } from "@/lib/v2/france";

/**
 * Marque du territoire français du badge « Fabriqué en France » : le logo fourni par le client
 * (`certifications.madeInFrance.logo`), sinon la silhouette de l'Hexagone et de la Corse au trait fin.
 */
export function TerritoryMark({ className }: { className?: string }) {
  const { logo } = siteConfig.certifications.madeInFrance;

  if (logo) {
    return (
      <Image
        src={logo.src}
        alt={logo.alt}
        width={96}
        height={96}
        unoptimized
        className={className}
      />
    );
  }

  return (
    <svg
      viewBox="36 24 548 544"
      className={className}
      role="img"
      aria-label="Silhouette de la France"
      focusable="false"
    >
      <g
        fill="currentColor"
        fillOpacity=".14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      >
        <path d={FRANCE_PATH} vectorEffect="non-scaling-stroke" />
        <path d={CORSICA_PATH} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}
