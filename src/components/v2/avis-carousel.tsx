"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { Stars } from "@/components/v2/stars";
import type { Avis } from "@/lib/v2/avis";

function Signature({ avis }: { avis: Avis }) {
  return (
    <figcaption className="mt-5 border-t border-line pt-4 text-[0.78rem] text-olive-soft">
      <span className="block text-sm font-semibold text-olive">{avis.auteur}</span>
      Avis Google{avis.visite ? ` · visite en ${avis.visite}` : ""}
    </figcaption>
  );
}

/**
 * Les avis en carrousel : on glisse au doigt, ou on avance avec les flèches. Un avis trop long pour sa
 * carte est coupé ; « Lire la suite » l'ouvre en entier (<dialog> natif : focus piégé, fermeture avec
 * Échap, la croix ou un clic à côté).
 */
export function AvisCarousel({ avis, googleUrl }: { avis: readonly Avis[]; googleUrl: string }) {
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Avis | null>(null);
  const [cut, setCut] = useState<ReadonlySet<number>>(new Set());
  const [edge, setEdge] = useState({ start: true, end: false });

  const onScroll = useCallback(() => {
    const element = track.current;
    if (!element) return;
    const start = element.scrollLeft <= 1;
    const end = element.scrollLeft >= element.scrollWidth - element.clientWidth - 1;
    setEdge((previous) =>
      previous.start === start && previous.end === end ? previous : { start, end },
    );
  }, []);

  // Quels textes dépassent de leur carte ? Cela dépend de la largeur et de la police chargée.
  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const measure = () => {
      const next = new Set<number>();
      element.querySelectorAll("blockquote p").forEach((text, index) => {
        if (text.scrollHeight > text.clientHeight + 1) next.add(index);
      });
      setCut(next);
      onScroll();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    void document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, [onScroll]);

  /** Avance ou recule d'autant de cartes qu'on en voit en entier. */
  const move = (direction: 1 | -1) => {
    const element = track.current;
    const card = element?.querySelector("figure");
    if (!element || !card) return;
    const step = card.offsetWidth + parseFloat(getComputedStyle(element).columnGap);
    const count = Math.max(1, Math.floor(element.clientWidth / step + 0.1));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollBy({ left: direction * step * count, behavior: reduced ? "auto" : "smooth" });
  };

  const read = (item: Avis) => {
    setOpen(item);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const onBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) close();
  };

  return (
    <>
      <div
        ref={track}
        className="sv-avis"
        role="region"
        aria-label="Avis clients"
        tabIndex={0}
        onScroll={onScroll}
      >
        {avis.map((item, index) => (
          <figure
            key={`${item.auteur}-${index}`}
            className="sv-card flex flex-col p-7 md:p-8"
            style={{ "--card-bg": "var(--ivory)" } as React.CSSProperties}
          >
            <Stars score={item.note} size="size-4" />
            <blockquote className="mt-4 flex-1">
              <p className="line-clamp-6 leading-[1.7] whitespace-pre-line text-olive">
                {item.texte.replace(/\n{2,}/g, "\n")}
              </p>
              {cut.has(index) ? (
                <button type="button" className="sv-avis__more" onClick={() => read(item)}>
                  Lire la suite
                  <span className="sr-only"> de l&apos;avis de {item.auteur}</span>
                </button>
              ) : null}
            </blockquote>
            <Signature avis={item} />
          </figure>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
        <div className="flex gap-3">
          <button
            type="button"
            className="sv-avis__arrow"
            onClick={() => move(-1)}
            disabled={edge.start}
          >
            <ChevronLeft size={20} aria-hidden />
            <span className="sr-only">Avis précédents</span>
          </button>
          <button
            type="button"
            className="sv-avis__arrow"
            onClick={() => move(1)}
            disabled={edge.end}
          >
            <ChevronRight size={20} aria-hidden />
            <span className="sr-only">Avis suivants</span>
          </button>
        </div>
        <a
          href={googleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="border-b border-sun pb-0.5 text-sm font-semibold text-olive"
        >
          Voir la fiche sur Google
        </a>
      </div>

      <dialog
        ref={dialog}
        className="sv-avis-dialog"
        aria-label="Avis complet"
        onClose={() => setOpen(null)}
        onClick={onBackdrop}
      >
        <div className="p-7 md:p-9">
          <button type="button" className="sv-avis__arrow ml-auto" onClick={close}>
            <X size={18} aria-hidden />
            <span className="sr-only">Fermer l&apos;avis</span>
          </button>
          {open ? (
            <figure>
              <Stars score={open.note} />
              <blockquote className="mt-4">
                <p className="leading-[1.75] whitespace-pre-line">{open.texte}</p>
              </blockquote>
              <Signature avis={open} />
            </figure>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
