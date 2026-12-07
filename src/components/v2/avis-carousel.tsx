"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from "react";
import { AvisNote } from "@/components/v2/avis-note";
import { Stars } from "@/components/v2/stars";
import type { Avis } from "@/lib/v2/avis";

/** Les cartes attendent que les étoiles soient presque allumées, puis arrivent (millisecondes). */
const AFTER_NOTE = 1000;
const CASCADE = 1300;

/** Téléphone : une carte à la fois au milieu de l'écran (même seuil que dans site.css). */
const PHONE = "(max-width: 767px)";
const watchPhone = (notify: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
const isPhone = () => window.matchMedia(PHONE).matches;

/** Distance entre les débuts de deux cartes voisines. */
const stepOf = (track: HTMLElement) =>
  (track.querySelector("figure")?.offsetWidth ?? 0) + parseFloat(getComputedStyle(track).columnGap);

const behavior = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

function Signature({ avis }: { avis: Avis }) {
  return (
    <figcaption className="mt-5 border-t border-line pt-4 text-[0.78rem] text-olive-soft">
      <span className="block text-sm font-semibold text-olive">{avis.auteur}</span>
      Avis Google{avis.visite ? ` · visite en ${avis.visite}` : ""}
    </figcaption>
  );
}

/**
 * La note puis les avis en carrousel. À l'arrivée dans la section, les premières cartes entrent l'une
 * après l'autre par la droite (voir `data-cascade` dans site.css). On glisse au doigt, ou on avance avec
 * les flèches. Un avis trop long pour sa carte est coupé ; « Lire la suite » l'ouvre en entier (<dialog>
 * natif : focus piégé, fermeture avec Échap, la croix ou un clic à côté).
 *
 * Halo doré : sur téléphone, la carte au milieu de l'écran le prend d'elle-même (toucher une voisine
 * l'amène au milieu) ; au-delà, cliquer ou toucher une carte la choisit.
 */
export function AvisCarousel({
  avis,
  rating,
}: {
  avis: readonly Avis[];
  rating: { score: number; count: number; url: string };
}) {
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Avis | null>(null);
  const [cut, setCut] = useState<ReadonlySet<number>>(new Set());
  const [edge, setEdge] = useState({ start: true, end: false });
  const [cascade, setCascade] = useState<"idle" | "wait" | "play">("idle");
  const [selected, setSelected] = useState<number | null>(null);
  const [centered, setCentered] = useState(0);
  const phone = useSyncExternalStore(watchPhone, isPhone, () => false);
  const noteStart = useRef(0);
  const onNotePlay = useCallback(() => {
    noteStart.current = performance.now();
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (element.getBoundingClientRect().top < window.innerHeight * 0.8) return;

    let timer = 0;
    const frame = requestAnimationFrame(() => setCascade("wait"));
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        // Un court instant d'attente : si la note arrive en même temps, elle est comptée d'abord.
        timer = window.setTimeout(() => {
          const lead = noteStart.current
            ? Math.max(0, AFTER_NOTE - (performance.now() - noteStart.current))
            : 0;
          element.style.setProperty("--lead", `${lead}ms`);
          setCascade("play");
          timer = window.setTimeout(() => setCascade("idle"), lead + CASCADE);
        }, 60);
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0.2 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, []);

  const onScroll = useCallback(() => {
    const element = track.current;
    if (!element) return;
    const start = element.scrollLeft <= 1;
    const end = element.scrollLeft >= element.scrollWidth - element.clientWidth - 1;
    // Sur téléphone, les cartes s'accrochent au milieu : la position donne le rang de celle du centre.
    setCentered(Math.round(element.scrollLeft / stepOf(element)));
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
    if (!element) return;
    const step = stepOf(element);
    const count = Math.max(1, Math.floor(element.clientWidth / step + 0.1));
    element.scrollBy({ left: direction * step * count, behavior: behavior() });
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
      <AvisNote score={rating.score} count={rating.count} onPlay={onNotePlay} />

      <div
        ref={track}
        className="sv-avis mt-9"
        data-cascade={cascade === "idle" ? undefined : cascade}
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
            data-selected={(phone ? centered : selected) === index ? "" : undefined}
            onClick={(event) => {
              const element = track.current;
              if (phone) {
                if (element && index !== centered) {
                  element.scrollTo({ left: index * stepOf(element), behavior: behavior() });
                }
                return;
              }
              // Un second clic sur la carte retire le halo, sauf sur « Lire la suite ».
              const onButton = (event.target as HTMLElement).closest("button");
              setSelected((current) => (current === index && !onButton ? null : index));
            }}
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
          href={rating.url}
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
