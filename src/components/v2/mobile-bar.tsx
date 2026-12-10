"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Distance à parcourir dans un même sens avant que la barre change d'état (un doigt qui tremble ne la fait pas clignoter). */
const STEP = 12;
/** En haut et en bas de la page, la barre reste toujours affichée. */
const EDGE = 80;

/**
 * Barre d'actions fixe du mobile (« Appeler », « Étude gratuite »). Elle glisse hors de l'écran quand on
 * descend dans la page, pour laisser la place aux photos, et revient dès qu'on remonte un peu. Elle reste
 * affichée en haut et en bas de la page, et quand un de ses boutons a le focus clavier ; elle reste
 * cachée tant qu'une séquence au défilement est à l'écran (voir `inSequence`). Le mouvement
 * lui-même est dans site.css (`.sv-mobile-bar[data-hidden]`).
 */
export function MobileBar({ children }: { children: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = bar.current;
    if (!element) return;
    let anchor = window.scrollY;
    let hidden = false;
    let frame = 0;

    /**
     * Une séquence au défilement (« De la terrasse à la pièce », « Lames et screens ») est à l'écran :
     * sa scène reste fixe pendant l'animation. La barre qui reviendrait en remontant se poserait par-
     * dessus le texte et la légende et ferait « bouger » la scène : elle reste donc cachée, dans les
     * deux sens, jusqu'à la sortie de la séquence. Sans animation (mouvement réduit), rien n'est fixe.
     */
    const inSequence = () => {
      const track = document.querySelector<HTMLElement>(".sv-build__track");
      if (!track) return false;
      const { top, bottom } = track.getBoundingClientRect();
      if (bottom <= 0 || top >= window.innerHeight) return false;
      const sticky = track.querySelector(".sv-build__sticky");
      return !!sticky && getComputedStyle(sticky).position === "sticky";
    };

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const atEdge =
        y < EDGE || y + window.innerHeight >= document.documentElement.scrollHeight - EDGE;
      let next: boolean;
      if (inSequence()) next = true;
      else if (atEdge) next = false;
      else if (y > anchor + STEP) next = true;
      else if (y < anchor - STEP) next = false;
      else return;
      anchor = y;
      if (next !== hidden) {
        hidden = next;
        element.toggleAttribute("data-hidden", hidden);
      }
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={bar} className="sv-mobile-bar">
      {children}
    </div>
  );
}
