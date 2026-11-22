"use client";

import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type RefObject,
  type TouchEvent,
} from "react";
import { PhotoImage } from "@/components/v2/photo-image";
import { cn } from "@/lib/utils";
import { ROOMS, type Realisation, type RoomId } from "@/lib/v2/realisations";

interface TileProps {
  item: Realisation;
  onOpen: () => void;
  /** Second jeu de la boucle du carrousel : ignoré des lecteurs d'écran et du clavier. */
  duplicate?: boolean;
}

function Tile({ item, onOpen, duplicate = false }: TileProps) {
  return (
    <button
      type="button"
      className="sv-tile"
      onClick={onOpen}
      tabIndex={duplicate ? -1 : undefined}
      aria-label={duplicate ? undefined : `Agrandir la photo : ${item.title}`}
    >
      <PhotoImage
        slug={item.slug}
        alt=""
        widths={[480, 960, 1280]}
        sizes="(min-width: 768px) 34rem, 20rem"
        objectPosition={item.objectPosition}
      />
      <span className="sv-tile__zoom" aria-hidden>
        <Maximize2 size={15} />
      </span>
      <span className="sv-tile__caption">
        <span className="block text-[0.68rem] font-semibold tracking-[0.2em] text-sun uppercase">
          {item.label}
        </span>
        <span className="mt-1 block font-display text-[1.2rem] leading-tight font-medium">
          {item.title}
        </span>
      </span>
    </button>
  );
}

/**
 * Sur mobile (< 768 px), le carrousel avance seul, sans fin, et se fait aussi glisser au doigt : la
 * boucle est une zone défilante dont on fait avancer le défilement à vitesse constante (deux jeux
 * identiques de photos : on revient au début en passant du premier au second). Dès qu'un doigt touche
 * le carrousel, l'avance s'arrête ; elle reprend deux secondes après qu'il soit relevé. Sur grand écran
 * c'est l'animation CSS (voir `.sv-marquee` dans site.css) ; avec « réduire les animations », le
 * carrousel reste immobile et se fait glisser à la main.
 */
function useAutoScroll(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const mobile = window.matchMedia("(max-width: 767px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!mobile.matches || reduced.matches) return;

    const SPEED = 32; // pixels par seconde
    let frame = 0;
    let last = 0;
    let position = element.scrollLeft;
    let paused = false;
    let resume: ReturnType<typeof setTimeout> | undefined;

    /** Distance entre le début du premier jeu de photos et celui du second. */
    const loopWidth = () => {
      const [first, second] = Array.from(element.querySelectorAll<HTMLElement>(".sv-marquee__set"));
      return first && second ? second.offsetLeft - first.offsetLeft : 0;
    };

    const tick = (now: number) => {
      if (last && !paused) {
        position += (SPEED * Math.min(now - last, 100)) / 1000;
        const loop = loopWidth();
        if (loop > 0 && position >= loop) position -= loop;
        element.scrollLeft = position;
      }
      last = now;
      frame = requestAnimationFrame(tick);
    };

    const hold = () => {
      paused = true;
      clearTimeout(resume);
    };
    const release = () => {
      clearTimeout(resume);
      resume = setTimeout(() => {
        position = element.scrollLeft;
        paused = false;
      }, 2000);
    };

    element.addEventListener("touchstart", hold, { passive: true });
    element.addEventListener("touchend", release, { passive: true });
    element.addEventListener("touchcancel", release, { passive: true });
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(resume);
      element.removeEventListener("touchstart", hold);
      element.removeEventListener("touchend", release);
      element.removeEventListener("touchcancel", release);
    };
  }, [ref]);
}

interface CarouselProps {
  items: readonly Realisation[];
  onOpen: (index: number) => void;
  className?: string;
}

/** Carrousel en boucle : deux jeux identiques de photos, le second masqué aux lecteurs d'écran. */
function Carousel({ items, onOpen, className }: CarouselProps) {
  const ref = useRef<HTMLDivElement>(null);
  useAutoScroll(ref);

  return (
    <div
      ref={ref}
      className={cn("sv-marquee", className)}
      role="region"
      aria-label="Photos de réalisations"
    >
      <div className="sv-marquee__track">
        <div className="sv-marquee__set">
          {items.map((item, index) => (
            <Tile key={item.slug} item={item} onOpen={() => onOpen(index)} />
          ))}
        </div>
        <div className="sv-marquee__set" aria-hidden>
          {items.map((item, index) => (
            <Tile key={`${item.slug}-bis`} item={item} onOpen={() => onOpen(index)} duplicate />
          ))}
        </div>
      </div>
    </div>
  );
}

interface RoomGalleryProps {
  items: readonly Realisation[];
}

/**
 * Carrousel « pièce par pièce » : défilement continu de toutes les photos ; après un choix de pièce, une
 * rangée fixe des photos correspondantes (grand écran) ou le même carrousel continu (mobile). Un clic
 * ouvre la photo en grand (<dialog> natif : focus piégé et fermeture avec Échap) : flèches du clavier ou
 * des boutons sur grand écran, glissement du doigt sur mobile.
 */
export function RoomGallery({ items }: RoomGalleryProps) {
  const [room, setRoom] = useState<RoomId | "all">("all");
  const [open, setOpen] = useState<number | null>(null);
  /** Sens du dernier changement de photo : la nouvelle photo arrive de ce côté. */
  const [slide, setSlide] = useState<"next" | "prev" | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const rooms = ROOMS.filter((candidate) => items.some((item) => item.room === candidate.id));
  const visible = room === "all" ? items : items.filter((item) => item.room === room);
  const current = open === null ? undefined : visible[open];

  const openAt = (index: number) => {
    setSlide(null);
    setOpen(index);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const step = (delta: number) => {
    setSlide(delta > 0 ? "next" : "prev");
    setOpen((index) =>
      index === null ? index : (index + delta + visible.length) % visible.length,
    );
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };
  const onBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) close();
  };

  // Glissement du doigt : un geste surtout horizontal change de photo (vers la gauche : la suivante).
  const onTouchStart = (event: TouchEvent<HTMLDialogElement>) => {
    const touch = event.touches[0];
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  };
  const onTouchEnd = (event: TouchEvent<HTMLDialogElement>) => {
    const start = touchStart.current;
    const touch = event.changedTouches[0];
    touchStart.current = null;
    if (!start || !touch || visible.length < 2) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
  };

  return (
    <>
      <div
        role="group"
        aria-label="Choisir une pièce"
        className="container-page flex flex-wrap justify-center gap-3"
      >
        <button
          type="button"
          className="sv-chip"
          aria-pressed={room === "all"}
          onClick={() => setRoom("all")}
        >
          Toutes les pièces
        </button>
        {rooms.map((candidate) => (
          <button
            key={candidate.id}
            type="button"
            className="sv-chip"
            aria-pressed={room === candidate.id}
            onClick={() => setRoom(candidate.id)}
          >
            {candidate.label}
          </button>
        ))}
      </div>

      {room === "all" ? (
        <Carousel items={items} onOpen={openAt} className="mt-12" />
      ) : (
        <div key={room} className="sv-fade-in">
          <div className="sv-tiles container-page mt-12">
            {visible.map((item, index) => (
              <Tile key={item.slug} item={item} onOpen={() => openAt(index)} />
            ))}
          </div>
          <Carousel items={visible} onOpen={openAt} className="mt-12 md:hidden" />
        </div>
      )}

      <dialog
        ref={dialog}
        className="sv-lightbox"
        aria-label="Photo agrandie"
        onClose={() => setOpen(null)}
        onKeyDown={onKeyDown}
        onClick={onBackdrop}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {current ? (
          <figure
            key={current.slug}
            className="sv-lightbox__figure"
            data-slide={slide ?? undefined}
          >
            <div className="sv-lightbox__photo">
              <PhotoImage
                slug={current.slug}
                alt={current.alt}
                widths={[960, 1280]}
                sizes="(min-width: 1024px) 70vw, 100vw"
                priority
              />
            </div>
            <figcaption className="mt-4 text-center text-ivory">
              <span className="block text-[0.7rem] font-semibold tracking-[0.2em] text-sun uppercase">
                {current.label}
              </span>
              <span className="mt-1 block font-display text-xl">{current.title}</span>
              {/* Sans flèches sur mobile : un repère indique qu'on peut glisser. */}
              {visible.length > 1 && open !== null ? (
                <span className="mt-3 block text-[0.72rem] tracking-[0.22em] text-ivory/60 md:hidden">
                  {open + 1} / {visible.length} · glissez
                </span>
              ) : null}
            </figcaption>
          </figure>
        ) : null}

        <button type="button" className="sv-lightbox__btn top-4 right-4" onClick={close}>
          <X size={22} aria-hidden />
          <span className="sr-only">Fermer</span>
        </button>
        {visible.length > 1 ? (
          <>
            <button
              type="button"
              className={cn(
                "sv-lightbox__btn sv-lightbox__btn--nav top-1/2 left-3 -translate-y-1/2 md:left-6",
              )}
              onClick={() => step(-1)}
            >
              <ChevronLeft size={24} aria-hidden />
              <span className="sr-only">Photo précédente</span>
            </button>
            <button
              type="button"
              className={cn(
                "sv-lightbox__btn sv-lightbox__btn--nav top-1/2 right-3 -translate-y-1/2 md:right-6",
              )}
              onClick={() => step(1)}
            >
              <ChevronRight size={24} aria-hidden />
              <span className="sr-only">Photo suivante</span>
            </button>
          </>
        ) : null}
      </dialog>
    </>
  );
}
