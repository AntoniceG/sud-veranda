"use client";

import { useEffect, useRef } from "react";

/** Les trois arcs : rayon (repère 800 x 800), épaisseur, trait et vide, opacité au repos. */
const ARCS = [
  { r: 150, width: 1.6, dash: "620 322", opacity: 0.4 },
  { r: 215, width: 1.4, dash: "860 490", opacity: 0.28 },
  { r: 280, width: 1.2, dash: "1100 660", opacity: 0.18 },
] as const;

/**
 * Grands arcs dorés derrière l'appel à l'action final. Ils tournent très lentement et se tracent l'un
 * après l'autre (en or plus vif, qui s'adoucit ensuite) quand l'arc intérieur est bien à l'écran.
 * `data-arcs` : « wait » une fois la page prête (arcs effacés), « draw » à leur arrivée ; le tracé
 * lui-même et sa condition (mouvement accepté) sont dans site.css. Sans JavaScript, les arcs sont
 * simplement là.
 */
export function CtaArcs() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const element = svg.current;
    const target = element?.querySelector("circle");
    if (!element || !target) return;
    element.dataset.arcs = "wait";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        element.dataset.arcs = "draw";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.75 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <svg ref={svg} className="sv-cta__sun" viewBox="0 0 800 800" aria-hidden>
      {ARCS.map((arc) => (
        <g key={arc.r} fill="none" stroke="#E4B342" strokeLinecap="round">
          <circle
            cx="400"
            cy="400"
            r={arc.r}
            strokeWidth={arc.width}
            strokeDasharray={arc.dash}
            strokeOpacity={arc.opacity}
          />
        </g>
      ))}
    </svg>
  );
}
