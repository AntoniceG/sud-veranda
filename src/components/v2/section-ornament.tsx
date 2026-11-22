import { useId } from "react";

/**
 * Séparateur entre deux sections : la section pierre monte en douce arche dans la section ivoire
 * qui la précède, comme un horizon, et trois filets dorés suivent sa courbe (écho des trois arcs du
 * logo et des arches des photos). Aucune icône : seulement une forme et des filets.
 * À poser au sommet d'une section pierre (le parent doit être `relative`).
 */
export function SectionOrnament() {
  // Identifiant unique par instance : le séparateur est posé plusieurs fois dans la page.
  const gradient = `orn-${useId().replace(/:/g, "")}`;
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 960 96"
      preserveAspectRatio="none"
      className="pointer-events-none absolute top-0 left-1/2 z-10 h-16 w-[min(64rem,94%)] -translate-x-1/2 -translate-y-[calc(100%-1px)] md:h-20"
      fill="none"
    >
      <defs>
        <linearGradient id={gradient} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#E4B342" stopOpacity="0" />
          <stop offset=".22" stopColor="#E4B342" stopOpacity=".9" />
          <stop offset=".78" stopColor="#E4B342" stopOpacity=".9" />
          <stop offset="1" stopColor="#E4B342" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* La colline de pierre, qui prolonge la section du dessous. */}
      <path d="M0 96C190 96 270 8 480 8s290 88 480 88Z" style={{ fill: "var(--stone)" }} />
      {/* Trois filets dorés qui suivent la courbe. */}
      <path
        d="M0 96C190 96 270 8 480 8s290 88 480 88"
        stroke={`url(#${gradient})`}
        strokeWidth="1.4"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M0 96C190 96 270 24 480 24s290 72 480 72"
        stroke={`url(#${gradient})`}
        strokeWidth="1.2"
        opacity=".6"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M0 96C190 96 270 40 480 40s290 56 480 56"
        stroke={`url(#${gradient})`}
        strokeWidth="1"
        opacity=".35"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
