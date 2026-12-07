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
        <span className="mt-1 block font-display text-[1.2rem] leading-tight font-bold">
          {item.title}
        </span>
      </span>
    </button>
  );
}

/**
 * Défilement du carrousel : une zone défilante dont on fait avancer le défilement à vitesse constante,
 * sans fin (deux jeux identiques de photos : on revient au début en passant du premier au second).
 *
 * - Les flèches (grand écran) font glisser le carrousel d'une photo, en douceur.
 * - Le carrousel se fait aussi glisser au doigt (mobile) ou au pavé tactile : l'avance s'arrête, puis
 *   reprend deux secondes après le dernier geste.
 * - Au survol de la souris ou au clavier, l'avance s'arrête ; elle reprend en sortant.
 * - Avec « réduire les animations », rien n'avance seul : flèches et glissement seulement.
 */
function useCarouselScroll(ref: RefObject<HTMLDivElement | null>) {
  const stepRef = useRef<(direction: 1 | -1) => void>(() => {});

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const SPEED = 32; // pixels par seconde
    const RESUME_DELAY = 2000;
    let frame = 0;
    let last = 0;
    /** Position voulue du défilement (le navigateur arrondit `scrollLeft`). */
    let position = element.scrollLeft;
    /** Cible d'un glissement aux flèches, `null` hors glissement. */
    let target: number | null = null;
    let hovered = false;
    let touching = false;
    let pausedUntil = 0;
    /** Dernière valeur écrite par le script : tout autre défilement vient de l'utilisateur. */
    let written = element.scrollLeft;

    /** Distance entre le début du premier jeu de photos et celui du second. */
    const loopWidth = () => {
      const [first, second] = Array.from(element.querySelectorAll<HTMLElement>(".sv-marquee__set"));
      return first && second ? second.offsetLeft - first.offsetLeft : 0;
    };

    /** Largeur d'un pas : une photo et l'espace qui la suit. */
    const stepWidth = () => {
      const tiles = element.querySelectorAll<HTMLElement>(".sv-tile");
      const [a, b] = [tiles[0], tiles[1]];
      return a && b ? b.offsetLeft - a.offsetLeft : element.clientWidth * 0.8;
    };

    const write = (value: number) => {
      element.scrollLeft = value;
      written = element.scrollLeft;
    };

    /** Ramène la position (et la cible) dans le premier tour de boucle. */
    const wrap = () => {
      const loop = loopWidth();
      if (loop <= 0) return;
      if (position >= loop) {
        position -= loop;
        if (target !== null) target -= loop;
      } else if (position < 0) {
        position += loop;
        if (target !== null) target += loop;
      }
    };

    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 100) : 0;
      last = now;

      if (target !== null) {
        // Glissement aux flèches : approche amortie de la cible.
        const delta = target - position;
        if (Math.abs(delta) < 0.5) {
          position = target;
          target = null;
        } else {
          position += delta * Math.min(1, dt / 110);
        }
        wrap();
        write(position);
      } else if (!reduced.matches && !hovered && !touching && now > pausedUntil) {
        position += (SPEED * dt) / 1000;
        wrap();
        write(position);
      }
      frame = requestAnimationFrame(tick);
    };

    stepRef.current = (direction) => {
      pausedUntil = performance.now() + RESUME_DELAY * 2;
      const from = target ?? position;
      if (direction < 0 && from - stepWidth() < 0) {
        // Recul depuis le début : on passe d'abord au second jeu, identique.
        const loop = loopWidth();
        position += loop;
        target = from + loop - stepWidth();
        write(position);
        return;
      }
      if (reduced.matches) {
        position = from + direction * stepWidth();
        target = null;
        wrap();
        write(position);
        return;
      }
      target = from + direction * stepWidth();
    };

    const onScroll = () => {
      // Défilement venu de l'utilisateur (doigt, pavé tactile) : on le suit et on attend.
      if (Math.abs(element.scrollLeft - written) > 1) {
        position = element.scrollLeft;
        written = position;
        target = null;
        pausedUntil = performance.now() + RESUME_DELAY;
      }
    };
    const enter = () => (hovered = true);
    const leave = () => (hovered = false);
    const hold = () => {
      touching = true;
      target = null;
    };
    const release = () => {
      touching = false;
      position = element.scrollLeft;
      pausedUntil = performance.now() + RESUME_DELAY;
    };

    element.addEventListener("scroll", onScroll, { passive: true });
    element.addEventListener("mouseenter", enter);
    element.addEventListener("mouseleave", leave);
    element.addEventListener("focusin", enter);
    element.addEventListener("focusout", leave);
    element.addEventListener("touchstart", hold, { passive: true });
    element.addEventListener("touchend", release, { passive: true });
    element.addEventListener("touchcancel", release, { passive: true });
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("scroll", onScroll);
      element.removeEventListener("mouseenter", enter);
      element.removeEventListener("mouseleave", leave);
      element.removeEventListener("focusin", enter);
      element.removeEventListener("focusout", leave);
      element.removeEventListener("touchstart", hold);
      element.removeEventListener("touchend", release);
      element.removeEventListener("touchcancel", release);
    };
  }, [ref]);

  return (direction: 1 | -1) => stepRef.current(direction);
}

interface CarouselProps {
  items: readonly Realisation[];
  onOpen: (index: number) => void;
  className?: string;
}

/**
 * Carrousel en boucle : deux jeux identiques de photos, le second masqué aux lecteurs d'écran. Sur
 * grand écran, deux flèches de part et d'autre pour le faire glisser à la main.
 */
function Carousel({ items, onOpen, className }: CarouselProps) {
  const ref = useRef<HTMLDivElement>(null);
  const step = useCarouselScroll(ref);

  return (
    <div className={cn("sv-carousel", className)}>
      <div ref={ref} className="sv-marquee" role="region" aria-label="Photos de réalisations">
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
      <button
        type="button"
        className="sv-carousel__arrow sv-carousel__arrow--prev"
        onClick={() => step(-1)}
      >
        <ChevronLeft size={24} aria-hidden />
        <span className="sr-only">Photos précédentes</span>
      </button>
      <button
        type="button"
        className="sv-carousel__arrow sv-carousel__arrow--next"
        onClick={() => step(1)}
      >
        <ChevronRight size={24} aria-hidden />
        <span className="sr-only">Photos suivantes</span>
      </button>
    </div>
  );
}

interface RoomGalleryProps {
  items: readonly Realisation[];
  /** Choix de la pièce au-dessus des photos (accueil). */
  filter?: boolean;
}

/**
 * Carrousel « pièce par pièce » : défilement continu de toutes les photos ; après un choix de pièce, une
 * rangée fixe des photos correspondantes (grand écran) ou le même carrousel continu (mobile). Un clic
 * ouvre la photo en grand (<dialog> natif : focus piégé et fermeture avec Échap) : flèches du clavier ou
 * des boutons sur grand écran, glissement du doigt sur mobile.
 *
 * Sans filtre (pages de savoir-faire) et avec moins de quatre photos, pas assez pour une boucle sur grand
 * écran : elles y sont posées en rangée.
 */
export function RoomGallery({ items, filter = true }: RoomGalleryProps) {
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
        hidden={!filter}
        aria-label="Choisir une pièce"
        className={cn("container-page flex-wrap justify-center gap-3", filter && "flex")}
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

      {room === "all" && (filter || items.length >= 4) ? (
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
