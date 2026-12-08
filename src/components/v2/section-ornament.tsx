"use client";

import { useEffect, useId, useRef } from "react";

/** Les trois filets, du plus haut au plus bas : hauteur de la crête, retard de la houle, trait. */
const LINES = [
  { height: 88, lag: 0, width: 1.4, opacity: 1 },
  { height: 72, lag: 0.9, width: 1.2, opacity: 0.6 },
  { height: 56, lag: 1.8, width: 1, opacity: 0.35 },
];

/** Houle : amplitude (part de la hauteur), longueur d'onde (unités du dessin), période et mise en route (s). */
const SWELL = 0.08;
const WAVELENGTH = 420;
const PERIOD = 7;
const RAMP = 2;

/** Courbe au repos : la même arche que les filets de départ. */
const restPath = (h: number) => `M0 96C190 96 270 ${96 - h} 480 ${96 - h}s290 ${h} 480 ${h}`;

/** La même arche découpée en points [abscisse, part de la hauteur], pour pouvoir la faire onduler. */
const PROFILE: [number, number][] = (() => {
  const left = Array.from({ length: 41 }, (_, i): [number, number] => {
    const u = i / 40;
    const x = 570 * (1 - u) ** 2 * u + 810 * (1 - u) * u ** 2 + 480 * u ** 3;
    return [x, u * u * (3 - 2 * u)];
  });
  const right = left
    .slice(0, -1)
    .reverse()
    .map(([x, rise]): [number, number] => [960 - x, rise]);
  return [...left, ...right];
})();

/** L'arche à l'instant `time` : la houle avance vers la droite et s'éteint avec la courbe aux bords. */
function wavePath(height: number, lag: number, time: number, swell: number) {
  const points = PROFILE.map(([x, rise]) => {
    const phase = 2 * Math.PI * (x / WAVELENGTH - time / PERIOD) - lag;
    return `${x.toFixed(1)} ${(96 - rise * height * (1 + swell * Math.sin(phase))).toFixed(2)}`;
  });
  return `M${points.join("L")}`;
}

/**
 * Séparateur entre deux sections : la section pierre monte en douce arche dans la section ivoire
 * qui la précède, comme un horizon, et trois filets dorés suivent sa courbe (écho des trois arcs du
 * logo et des arches des photos). Aucune icône : seulement une forme et des filets.
 * L'arche ondule lentement tant qu'elle est à l'écran (jamais avec « réduire les animations ») ;
 * ses deux extrémités restent fixes, la jonction avec la section ne bouge donc pas.
 * À poser au sommet d'une section pierre (le parent doit être `relative`).
 */
export function SectionOrnament() {
  // Identifiant unique par instance : le séparateur est posé plusieurs fois dans la page.
  const gradient = `orn-${useId().replace(/:/g, "")}`;
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const hill = svg.querySelector("[data-hill]");
    const lines = svg.querySelectorAll("[data-line]");
    let frame = 0;
    let last = 0;
    let time = 0;

    const draw = (now: number) => {
      time += last ? Math.min(now - last, 100) / 1000 : 0;
      last = now;
      const swell = SWELL * Math.min(time / RAMP, 1);
      LINES.forEach(({ height, lag }, i) => {
        const d = wavePath(height, lag, time, swell);
        lines[i]?.setAttribute("d", d);
        // La colline de pierre suit le filet du haut.
        if (i === 0) hill?.setAttribute("d", `${d}Z`);
      });
      frame = requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry?.isIntersecting) frame = requestAnimationFrame(draw);
    });
    observer.observe(svg);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg
      ref={ref}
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
      <path data-hill d={`${restPath(88)}Z`} style={{ fill: "var(--stone)" }} />
      {/* Trois filets dorés qui suivent la courbe. */}
      {LINES.map(({ height, width, opacity }) => (
        <path
          key={height}
          data-line
          d={restPath(height)}
          stroke={`url(#${gradient})`}
          strokeWidth={width}
          opacity={opacity}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
