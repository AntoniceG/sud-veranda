"use client";

import { useEffect, useRef, useState } from "react";
import { Stars } from "@/components/v2/stars";

/** Durée de la montée de la note, en millisecondes. */
const DURATION = 1300;

const format = (value: number) =>
  value.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/**
 * La note de la fiche Google. Quand elle arrive à l'écran, elle monte de 0 à sa valeur et les étoiles
 * s'allument une à une. Sans JavaScript, avec « réduire les animations » ou si elle est déjà à
 * l'écran au chargement, la valeur est affichée d'emblée.
 */
export function AvisNote({
  score,
  count,
  onPlay,
}: {
  score: number;
  count: number;
  onPlay: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(score);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (element.getBoundingClientRect().top < window.innerHeight * 0.8) return;

    let frame = requestAnimationFrame(() => setValue(0));
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setPlaying(true);
        onPlay();
        let start = 0;
        const step = (now: number) => {
          start ||= now;
          const t = Math.min(1, (now - start) / DURATION);
          setValue(score * (1 - Math.pow(1 - t, 2)));
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { rootMargin: "0px 0px -20% 0px", threshold: 1 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [score, onPlay]);

  return (
    <div
      ref={root}
      className="sv-avis-note reveal mx-auto mt-12 flex w-fit flex-wrap items-center justify-center gap-x-6 gap-y-3 rounded-full border border-line bg-ivory px-8 py-4"
      data-playing={playing ? "" : undefined}
    >
      <span className="flex items-baseline gap-2">
        <span
          className="font-display text-[2.4rem] leading-none font-bold text-terracotta tabular-nums"
          aria-hidden
        >
          {format(value)}
        </span>
        <span className="sr-only">{format(score)}</span>
        <span className="text-sm text-olive-soft">/ 5</span>
      </span>
      <Stars score={value} label={score} />
      <span className="text-sm text-olive">{count} avis Google</span>
    </div>
  );
}
