"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import type { FaqItem } from "@/lib/v2/faq";

const subscribe = () => () => {};

/** Vrai une fois la page interactive, faux au rendu serveur. */
function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

/**
 * FAQ sur grand écran : les questions en liste à gauche, la réponse dans un panneau à droite, qui reste
 * en place pendant qu'on parcourt la liste. La première question est ouverte au départ ; les flèches
 * haut et bas (et Début, Fin) passent d'une question à l'autre (onglets verticaux, modèle WAI-ARIA).
 *
 * Rendue seulement une fois la page interactive : sans JavaScript, la liste de balises <details> reste
 * affichée (voir `.sv-faq-layout` dans site.css). Les réponses restent aussi dans la page sous cette
 * forme, masquée, pour les moteurs de recherche.
 */
export function FaqTabs({ items }: { items: readonly FaqItem[] }) {
  const hydrated = useHydrated();
  const [current, setCurrent] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();
  if (!hydrated) return null;

  const n = items.length;
  const select = (index: number, focus = false) => {
    const next = (index + n) % n;
    setCurrent(next);
    if (focus) tabs.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const targets: Record<string, number> = {
      ArrowDown: current + 1,
      ArrowUp: current - 1,
      Home: 0,
      End: n - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target, true);
  };

  const item = items[current];
  const tabId = (index: number) => `${base}-question-${index}`;

  return (
    <div className="sv-faq-tabs">
      <div
        role="tablist"
        aria-orientation="vertical"
        aria-label="Questions"
        className="sv-faq-tabs__list"
        onKeyDown={onKeyDown}
      >
        {items.map((entry, index) => (
          <button
            key={entry.question}
            ref={(node) => {
              tabs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={tabId(index)}
            aria-selected={index === current}
            aria-controls={`${base}-reponse`}
            tabIndex={index === current ? 0 : -1}
            className="sv-faq-tabs__tab"
            onClick={() => select(index)}
          >
            <span className="sv-faq-tabs__num" aria-hidden>
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>{entry.question}</span>
          </button>
        ))}
      </div>

      <div className="sv-faq-tabs__stage">
        {item ? (
          <div
            key={current}
            id={`${base}-reponse`}
            role="tabpanel"
            aria-labelledby={tabId(current)}
            tabIndex={0}
            className="sv-faq-tabs__panel"
          >
            <p className="sv-faq-tabs__count">
              Question {current + 1} sur {n}
            </p>
            <h3 className="sv-faq-tabs__question">{item.question}</h3>
            <p className="sv-faq-tabs__answer">{item.answer}</p>
            <div className="sv-faq-tabs__nav">
              <button type="button" onClick={() => select(current - 1)}>
                <ArrowLeft size={16} aria-hidden /> Précédente
              </button>
              <button type="button" onClick={() => select(current + 1)}>
                Suivante <ArrowRight size={16} aria-hidden />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
