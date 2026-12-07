"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Arche qui s'ouvre comme une porte à deux battants, une seule fois, dès qu'elle est bien à l'écran.
 * L'ouverture a sa propre durée (`.sv-arch[data-door]` dans services.css) au lieu de suivre le
 * défilement : avec une molette, un seul cran l'ouvrait presque d'un coup. Sans JavaScript, avec
 * « réduire les animations » ou si l'arche est déjà visible au chargement, la photo reste ouverte.
 */
export function ArchDoor({ className, children }: { className?: string; children: ReactNode }) {
  const arch = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = arch.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (element.getBoundingClientRect().top < window.innerHeight * 0.75) return;

    element.dataset.door = "closed";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        element.dataset.door = "open";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -25% 0px", threshold: 0.2 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      delete element.dataset.door;
    };
  }, []);

  return (
    <div ref={arch} className={cn("sv-arch", className)}>
      {children}
    </div>
  );
}
