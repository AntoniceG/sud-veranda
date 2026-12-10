"use client";

import { useEffect, useRef } from "react";

/**
 * Charge et décode d'avance les photos d'une séquence au défilement (scroll-sequence.tsx).
 *
 * Pourquoi : seule la première photo est visible ; les suivantes sont entièrement rognées par le
 * volet (`clip-path`), et le chargement différé du navigateur ne les télécharge pas tant qu'on ne les
 * voit pas. Elles arrivaient donc en plein volet, sur le réseau mobile, puis étaient décodées à ce
 * moment-là : saccade la première fois, fluide la seconde (images alors en cache). On les demande ici
 * dès que la section est à environ deux écrans, et `decode()` prépare les pixels avant le premier volet.
 */
export function SequenceWarmup() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = marker.current?.closest<HTMLElement>(".sv-build");
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const photos = section.querySelectorAll<HTMLImageElement>(".sv-build__layer img");
        photos.forEach((photo) => {
          photo.loading = "eager";
          photo.decode().catch(() => {
            /* Photo introuvable ou interrompue : elle s'affichera quand même au volet. */
          });
        });
      },
      { rootMargin: "200% 0px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return <span ref={marker} hidden />;
}
