"use client";

import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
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

interface RoomGalleryProps {
  items: readonly Realisation[];
}

/**
 * Carrousel « pièce par pièce » : défilement continu de toutes les photos, ou, après un choix de
 * pièce, une rangée fixe des photos correspondantes. Un clic ouvre la photo en grand (<dialog> natif :
 * focus piégé et fermeture avec Échap), flèches du clavier pour passer à la suivante.
 */
export function RoomGallery({ items }: RoomGalleryProps) {
  const [room, setRoom] = useState<RoomId | "all">("all");
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const rooms = ROOMS.filter((candidate) => items.some((item) => item.room === candidate.id));
  const visible = room === "all" ? items : items.filter((item) => item.room === room);
  const current = open === null ? undefined : visible[open];

  const openAt = (index: number) => {
    setOpen(index);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const step = (delta: number) =>
    setOpen((index) =>
      index === null ? index : (index + delta + visible.length) % visible.length,
    );

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };
  const onBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) close();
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
        <div className="sv-marquee mt-12" role="region" aria-label="Photos de réalisations">
          <div className="sv-marquee__track">
            <div className="sv-marquee__set">
              {items.map((item, index) => (
                <Tile key={item.slug} item={item} onOpen={() => openAt(index)} />
              ))}
            </div>
            <div className="sv-marquee__set" aria-hidden>
              {items.map((item, index) => (
                <Tile key={`${item.slug}-bis`} item={item} onOpen={() => openAt(index)} duplicate />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div key={room} className="sv-tiles sv-fade-in container-page mt-12">
          {visible.map((item, index) => (
            <Tile key={item.slug} item={item} onOpen={() => openAt(index)} />
          ))}
        </div>
      )}

      <dialog
        ref={dialog}
        className="sv-lightbox"
        aria-label="Photo agrandie"
        onClose={() => setOpen(null)}
        onKeyDown={onKeyDown}
        onClick={onBackdrop}
      >
        {current ? (
          <figure className="sv-lightbox__figure">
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
              className={cn("sv-lightbox__btn top-1/2 left-3 -translate-y-1/2 md:left-6")}
              onClick={() => step(-1)}
            >
              <ChevronLeft size={24} aria-hidden />
              <span className="sr-only">Photo précédente</span>
            </button>
            <button
              type="button"
              className={cn("sv-lightbox__btn top-1/2 right-3 -translate-y-1/2 md:right-6")}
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
