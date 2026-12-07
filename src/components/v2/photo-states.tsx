"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PhotoImage } from "@/components/v2/photo-image";
import { SectionOrnament } from "@/components/v2/section-ornament";
import { SCENE_WIDTHS, type Scene } from "@/lib/v2/scenes";

const DURATION = 4500;

/**
 * Une même vue dans plusieurs états (saisons, position des lames) : les photos, cadrées à l'identique,
 * se fondent lentement l'une dans l'autre. La nouvelle apparaît par-dessus la précédente, qui reste
 * pleine : aucune baisse de lumière au milieu du fondu. Les états défilent seuls tant que le visiteur
 * n'a rien choisi (jamais avec « réduire les animations »).
 */
export function PhotoStates({ scene }: { scene: Scene }) {
  const [view, setView] = useState({ current: 0, previous: -1 });
  const [touched, setTouched] = useState(false);
  const [visible, setVisible] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const count = scene.states.length;

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting)),
      { threshold: 0.5 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (touched || !visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(
      () => setView(({ current }) => ({ current: (current + 1) % count, previous: current })),
      DURATION,
    );
    return () => window.clearInterval(timer);
  }, [touched, visible, count]);

  const state = scene.states[view.current]!;
  const titleId = `${scene.id}-title`;

  return (
    <section className="relative bg-stone py-24 md:py-32" aria-labelledby={titleId}>
      <SectionOrnament />
      <div className="container-page">
        <div className="reveal mx-auto max-w-3xl text-center lg:max-w-5xl">
          <p className="eyebrow eyebrow-centered">{scene.eyebrow}</p>
          <h2 id={titleId} className="mt-5 section-title">
            {scene.title.debut} <em>{scene.title.fin}</em>
          </h2>
        </div>

        <div ref={frame} className="sv-states reveal mt-12 lg:mt-8">
          {scene.states.map((entry, i) => (
            <div
              key={entry.slug}
              className="sv-states__layer"
              data-layer={
                i === view.current ? "current" : i === view.previous ? "previous" : undefined
              }
              aria-hidden={i === view.current ? undefined : true}
            >
              <PhotoImage
                slug={entry.slug}
                alt={entry.alt}
                widths={SCENE_WIDTHS}
                sizes="(min-width: 1280px) 76rem, 120vw"
                objectPosition={scene.objectPosition}
              />
            </div>
          ))}
        </div>

        <div
          role="group"
          aria-label={scene.eyebrow}
          className="sv-states__tabs"
          style={{ "--count": count, "--duration": `${DURATION}ms` } as CSSProperties}
        >
          {scene.states.map((entry, i) => (
            <button
              key={entry.slug}
              type="button"
              aria-pressed={i === view.current}
              data-auto={!touched && visible && i === view.current ? "" : undefined}
              onClick={() => {
                setTouched(true);
                if (i !== view.current) setView({ current: i, previous: view.current });
              }}
            >
              {entry.label}
            </button>
          ))}
        </div>

        <div className="sv-states__texts" aria-live={touched ? "polite" : "off"}>
          <div
            key={state.slug}
            className="sv-fade-in sv-states__columns"
            data-columns={state.texts.length}
          >
            {state.texts.map((block) => (
              <div key={block.title}>
                {block.heading ? (
                  <p className="text-[0.68rem] font-semibold tracking-[0.24em] text-terracotta uppercase">
                    {block.heading}
                  </p>
                ) : null}
                <p className="mt-3 font-display text-[1.3rem] leading-tight font-bold text-olive">
                  {block.title}
                </p>
                <p className="mx-auto mt-3 max-w-sm leading-[1.75] text-olive-soft">{block.text}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-8 text-center text-[0.8rem] text-olive-soft">
          Images d&apos;illustration.
        </p>
      </div>
    </section>
  );
}
