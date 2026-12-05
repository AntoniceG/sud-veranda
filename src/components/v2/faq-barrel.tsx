"use client";

import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { FaqItem } from "@/lib/v2/faq";

/** Écart vertical entre deux questions du barillet, en pixels. */
const SPACING = 86;
/** Inclinaison d'une question par cran d'écart avec celle du milieu, en degrés. */
const TILT = 32;

/** Écart circulaire de `i` à la position `pos`, ramené entre -n/2 et n/2 (le barillet n'a pas de fin). */
function offset(i: number, pos: number, n: number): number {
  let d = (i - pos) % n;
  if (d < -n / 2) d += n;
  if (d >= n / 2) d -= n;
  return d;
}

const mod = (value: number, n: number) => ((value % n) + n) % n;

/**
 * FAQ sur mobile : un barillet de questions qu'on fait tourner au doigt (glissement vertical). Trois
 * questions sont visibles ; celles du haut et du bas, inclinées et en retrait, montrent qu'on peut
 * tourner. Le barillet ne prend la main que lorsque ses deux flèches (au-dessus et en dessous) sont
 * entièrement à l'écran, entre l'en-tête et la barre d'actions du bas : il est alors « armé »
 * (`data-armed`) et le doigt posé dessus le fait tourner sans faire défiler la page
 * (`touch-action: none`). Sinon, glisser sur le barillet fait simplement défiler la page.
 *
 * Toucher la question du milieu ouvre sa réponse : une carte (question + réponse) prend la place du
 * barillet. Toucher une question du haut ou du bas l'amène au milieu, puis l'ouvre. Réponse ouverte, les
 * flèches passent à la question voisine (réponse ouverte aussi) ; toucher la carte (question, réponse
 * ou croix) la referme.
 *
 * Les positions sont écrites directement dans le style des questions (pas de rendu React à chaque
 * image) ; seuls l'indice de la question du milieu et l'ouverture passent par l'état.
 */
export function FaqBarrel({ items }: { items: readonly FaqItem[] }) {
  const n = items.length;
  const root = useRef<HTMLDivElement>(null);
  const upArrow = useRef<HTMLButtonElement>(null);
  const downArrow = useRef<HTMLButtonElement>(null);
  const armed = useRef(false);
  const wheel = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLButtonElement | null)[]>([]);
  const pos = useRef(0);
  const animation = useRef(0);
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(false);

  const paint = useCallback(() => {
    rows.current.forEach((row, i) => {
      if (!row) return;
      const d = offset(i, pos.current, n);
      const distance = Math.abs(d);
      const visible = distance < 1.75;
      row.style.visibility = visible ? "visible" : "hidden";
      if (distance < 0.5) row.dataset.center = "";
      else delete row.dataset.center;
      if (!visible) return;
      row.style.transform = `translate(-50%, -50%) translateY(${d * SPACING}px) rotateX(${-d * TILT}deg) scale(${1 - Math.min(distance, 1.5) * 0.12})`;
      row.style.opacity = String(Math.max(0, 1 - distance * 0.5));
      row.style.zIndex = String(10 - Math.round(distance * 4));
    });
    const index = mod(Math.round(pos.current), n);
    setCurrent((previous) => (previous === index ? previous : index));
  }, [n]);

  /** Tourne en douceur jusqu'à `target` (position entière, éventuellement hors de 0..n-1). */
  const spinTo = useCallback(
    (target: number, onDone?: () => void) => {
      cancelAnimationFrame(animation.current);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        pos.current = target;
        paint();
        onDone?.();
        return;
      }
      const from = pos.current;
      const start = performance.now();
      const duration = Math.min(650, 260 + Math.abs(target - from) * 140);
      const frame = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        pos.current = from + (target - from) * eased;
        paint();
        if (t < 1) animation.current = requestAnimationFrame(frame);
        else onDone?.();
      };
      animation.current = requestAnimationFrame(frame);
    },
    [paint],
  );

  useEffect(() => {
    paint();
  }, [paint]);

  // Armé seulement quand les deux flèches sont entièrement visibles, sous l'en-tête et au-dessus de la
  // barre d'actions du bas quand elle est affichée.
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let frame = 0;

    const check = () => {
      frame = 0;
      const up = upArrow.current?.getBoundingClientRect();
      const down = downArrow.current?.getBoundingClientRect();
      if (!up || !down) return;
      const header = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      const bar = document.querySelector(".sv-mobile-bar")?.getBoundingClientRect();
      const top = Math.max(0, header);
      const bottom = Math.min(window.innerHeight, bar && bar.height > 0 ? bar.top : Infinity);
      const next = up.height > 0 && up.top >= top && down.bottom <= bottom;
      if (next !== armed.current) {
        armed.current = next;
        element.toggleAttribute("data-armed", next);
      }
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(check);
    };

    check();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // La barre du bas glisse hors de l'écran après le défilement : on revérifie à la fin du mouvement.
    document.addEventListener("transitionend", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("transitionend", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Glissement vertical au doigt (ou à la souris) : la rotation suit, puis s'aimante sur une question.
  useEffect(() => {
    const element = wheel.current;
    if (!element) return;
    let startY = 0;
    let startPos = 0;
    let lastY = 0;
    let lastTime = 0;
    let velocity = 0; // crans par milliseconde
    let dragging = false;
    let moved = false;

    const down = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      // Pas armé : le doigt fait défiler la page (voir `touch-action` dans site.css).
      if (!armed.current) return;
      cancelAnimationFrame(animation.current);
      dragging = true;
      moved = false;
      startY = lastY = event.clientY;
      startPos = pos.current;
      lastTime = event.timeStamp;
      velocity = 0;
    };
    const move = (event: PointerEvent) => {
      if (!dragging) return;
      const dy = event.clientY - startY;
      if (!moved && Math.abs(dy) > 6) {
        moved = true;
        element.setPointerCapture(event.pointerId);
      }
      if (!moved) return;
      const dt = event.timeStamp - lastTime;
      if (dt > 0) velocity = (-(event.clientY - lastY) / SPACING / dt) * 0.6 + velocity * 0.4;
      lastY = event.clientY;
      lastTime = event.timeStamp;
      pos.current = startPos - dy / SPACING;
      paint();
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      if (!moved) return; // simple toucher : le clic de la question s'en occupe
      // Élan : une rotation rapide continue sur quelques crans avant de s'aimanter.
      const momentum = Math.max(-4, Math.min(4, velocity * 150));
      spinTo(Math.round(pos.current + momentum));
    };

    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", up);
    return () => {
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", up);
      cancelAnimationFrame(animation.current);
    };
  }, [paint, spinTo]);

  // Réponse ouverte : la carte reçoit le focus (lecteurs d'écran, clavier) sans faire défiler la page.
  useEffect(() => {
    if (open) card.current?.focus({ preventScroll: true });
  }, [open, current]);

  /** Ouvre la réponse de la question `i` : l'amène d'abord au milieu si besoin. */
  const openQuestion = (i: number) => {
    const base = Math.round(pos.current);
    const step = Math.round(offset(i, base, n));
    if (step === 0) setOpen(true);
    else spinTo(base + step, () => setOpen(true));
  };

  /** Question voisine : le barillet tourne d'un cran (réponse ouverte, on passe d'une réponse à l'autre). */
  const turn = (delta: number) => {
    const target = Math.round(pos.current) + delta;
    if (open) {
      pos.current = target;
      paint();
    } else spinTo(target);
  };

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => wheel.current?.focus({ preventScroll: true }));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      turn(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      turn(-1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen(true);
    }
  };

  const item = items[current];

  return (
    <div ref={root} className="sv-barrel" data-open={open ? "" : undefined}>
      <button ref={upArrow} type="button" className="sv-barrel__turn" onClick={() => turn(-1)}>
        <ChevronUp size={18} aria-hidden />
        <span className="sr-only">Question précédente</span>
      </button>

      <div
        ref={wheel}
        className="sv-barrel__wheel"
        role="group"
        aria-roledescription="barillet"
        aria-label="Questions : faites tourner pour changer de question, touchez celle du milieu pour lire la réponse"
        tabIndex={open ? -1 : 0}
        hidden={open}
        onKeyDown={onKeyDown}
      >
        {items.map((entry, i) => (
          <button
            key={entry.question}
            ref={(node) => {
              rows.current[i] = node;
            }}
            type="button"
            className="sv-barrel__row"
            tabIndex={-1}
            aria-hidden={i === current ? undefined : true}
            aria-expanded={i === current ? open : undefined}
            onClick={() => openQuestion(i)}
          >
            <span>{entry.question}</span>
            {i === current ? (
              <span className="sv-barrel__cue" aria-hidden>
                Voir la réponse <ChevronDown size={14} />
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {open && item ? (
        <div
          ref={card}
          key={item.question}
          className="sv-barrel__card"
          role="region"
          aria-label={item.question}
          tabIndex={-1}
          // Toucher la carte, n'importe où, la referme ; le clic de ses boutons (croix, question, au
          // clavier aussi) remonte jusqu'ici.
          onClick={close}
        >
          <div className="sv-barrel__card-head">
            <p className="sv-barrel__count">
              {current + 1} / {n}
            </p>
            <button type="button" className="sv-barrel__close">
              <X size={18} aria-hidden />
              <span className="sr-only">Fermer la réponse et revenir aux questions</span>
            </button>
          </div>
          <button type="button" className="sv-barrel__card-question">
            {item.question}
          </button>
          <p className="sv-barrel__text">{item.answer}</p>
        </div>
      ) : null}

      <button ref={downArrow} type="button" className="sv-barrel__turn" onClick={() => turn(1)}>
        <ChevronDown size={18} aria-hidden />
        <span className="sr-only">Question suivante</span>
      </button>

      {open ? null : (
        <p className="sv-barrel__hint" aria-hidden>
          {current + 1} / {n} · faites tourner, touchez la question pour la réponse
        </p>
      )}
    </div>
  );
}
