"use client";

import { MapPin, Search, X } from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { PhotoImage } from "@/components/v2/photo-image";
import { siteConfig } from "@/config/site.config";
import { markerSide } from "@/lib/v2/commune-marker";
import { normalizeName, searchCommunes, type Commune } from "@/lib/v2/commune-search";
import { cn } from "@/lib/utils";
import { DEPARTEMENT_IMAGE, DEPARTEMENTS } from "@/lib/v2/departements";

/** Carte affichée en premier sur mobile : les Bouches-du-Rhône, où se trouve l'atelier. */
const START = DEPARTEMENTS.findIndex((departement) => departement.code === "13");

/** « dans le Var », « dans les Bouches-du-Rhône »… pour la réponse de la recherche. */
const IN_DEPARTEMENT: Record<string, string> = {
  "84": "dans le Vaucluse",
  "13": "dans les Bouches-du-Rhône",
  "83": "dans le Var",
};

/** Code postal affiché dans une suggestion : celui qui répond à la saisie (« 13013 »), sinon le premier. */
const postalCode = (commune: Commune, query: string) => {
  const digits = query.trim();
  const match = /^\d+$/.test(digits)
    ? commune.postalCodes.find((code) => code.startsWith(digits))
    : undefined;
  return match ?? commune.postalCodes[0];
};

/** Position d'un point de la carte (pixels de l'image d'origine), en % du cadre de la carte. */
const at = (x: number, y: number): CSSProperties => ({
  left: `${(x / DEPARTEMENT_IMAGE.width) * 100}%`,
  top: `${(y / DEPARTEMENT_IMAGE.height) * 100}%`,
});

/**
 * Les trois cartes de la zone d'intervention, sous une recherche « Votre commune est-elle dans notre
 * zone ? ». On tape un nom ou un code postal ; la commune choisie est pointée sur la carte de son
 * département par un point qui pulse. La liste des communes (communes.ts) n'est chargée qu'au premier
 * clic dans le champ.
 * - Grand écran (≥ 1024 px) : cartes côte à côte ; celle de la commune trouvée s'avance pendant que
 *   les deux autres s'estompent. Survoler une ville de la liste sous une carte fait pulser son point,
 *   et survoler son nom sur la carte allume la ville dans la liste.
 * - Mobile et tablette : une carte à la fois ; on glisse au doigt pour changer de département, ou on
 *   touche son nom dans les onglets au-dessus (défilement horizontal aimanté, sans bibliothèque). Une
 *   commune trouvée fait venir la bonne carte toute seule.
 * Les noms des villes sont écrits par le site à côté de leur point (même taille sur les trois cartes) :
 * des étiquettes sur fond ivoire sur mobile, le nom seul sur un voile clair au-delà.
 */
export function DepartementMaps() {
  const track = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const settle = useRef(0);
  const loading = useRef<Promise<void> | null>(null);
  const ids = useId();
  const [active, setActive] = useState(Math.max(START, 0));
  /** Ville survolée (liste ou carte) : « code:nom ». */
  const [hot, setHot] = useState<string | null>(null);
  const [communes, setCommunes] = useState<readonly Commune[] | null>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const [found, setFound] = useState<Commune | null>(null);
  const [missing, setMissing] = useState<string | null>(null);

  // Mobile : on ouvre sur les Bouches-du-Rhône, puis l'onglet actif suit le glissement.
  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const slides = Array.from(element.children) as HTMLElement[];
    const start = slides[Math.max(START, 0)];
    if (start && element.scrollWidth > element.clientWidth) {
      element.scrollLeft = start.offsetLeft - element.offsetLeft;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(slides.indexOf(entry.target as HTMLElement));
        }
      },
      { root: element, threshold: 0.6 },
    );
    slides.forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, []);

  const goTo = (index: number) => {
    const element = track.current;
    const slide = element?.children[index] as HTMLElement | undefined;
    if (!element || !slide) return;
    element.scrollTo({ left: slide.offsetLeft - element.offsetLeft, behavior: "smooth" });
  };

  /* ---------- Recherche de commune ---------- */

  const load = () => {
    loading.current ??= import("@/lib/v2/communes").then((module) => setCommunes(module.COMMUNES));
  };

  const suggestions = useMemo(
    () => (communes ? searchCommunes(communes, query) : []),
    [communes, query],
  );
  const listOpen = open && suggestions.length > 0;
  const optionId = (index: number) => `${ids}-commune-${index}`;

  const type = (value: string) => {
    load();
    setQuery(value);
    setOpen(true);
    setHighlighted(0);
    setFound(null);
    setMissing(null);
  };

  const choose = (commune: Commune) => {
    setFound(commune);
    setQuery(commune.name);
    setOpen(false);
    setMissing(null);

    // Mobile et tablette (une carte à la fois) : la carte du département vient d'elle-même, le
    // clavier se ferme, puis la page se cale pour montrer le champ, la réponse et la carte ensemble.
    const element = track.current;
    if (!element || element.scrollWidth <= element.clientWidth) return;
    goTo(DEPARTEMENTS.findIndex((departement) => departement.code === commune.dep));
    if (window.matchMedia("(pointer: coarse)").matches) input.current?.blur();
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      input.current?.scrollIntoView({ block: "start" });
    }, 350);
  };

  const clear = () => {
    setQuery("");
    setFound(null);
    setMissing(null);
    setOpen(false);
    input.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (suggestions.length === 0) return;
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setHighlighted((index) =>
        listOpen ? (index + step + suggestions.length) % suggestions.length : 0,
      );
      setOpen(true);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const pick = listOpen ? suggestions[highlighted] : suggestions[0];
      if (pick) choose(pick);
      else if (communes && normalizeName(query)) {
        setMissing(query.trim());
        setOpen(false);
      }
    } else if (event.key === "Escape") {
      if (listOpen) setOpen(false);
      else if (query) clear();
    }
  };

  /* ---------- Liste et carte reliées au survol (souris seulement) ---------- */

  const hover = (key: string) => ({
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === "mouse") setHot(key);
    },
    onPointerLeave: () => setHot((current) => (current === key ? null : current)),
  });

  return (
    <div className="sv-deps" data-focus={found ? found.dep : undefined}>
      <div className="sv-deps__finder">
        <label htmlFor={`${ids}-recherche`} className="sv-deps__finder-label">
          Votre commune est-elle dans notre zone ?
        </label>
        <div className="sv-deps__field">
          <Search size={18} aria-hidden className="sv-deps__field-icon" />
          <input
            ref={input}
            id={`${ids}-recherche`}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={listOpen}
            aria-controls={`${ids}-communes`}
            aria-activedescendant={listOpen ? optionId(highlighted) : undefined}
            autoComplete="off"
            spellCheck={false}
            placeholder="Nom de la commune ou code postal"
            value={query}
            onFocus={load}
            onChange={(event) => type(event.target.value)}
            onKeyDown={onKeyDown}
            onBlur={() => setOpen(false)}
          />
          {query ? (
            <button type="button" className="sv-deps__clear" onClick={clear}>
              <X size={16} aria-hidden />
              <span className="sr-only">Effacer la recherche</span>
            </button>
          ) : null}
          <ul
            id={`${ids}-communes`}
            role="listbox"
            aria-label="Communes"
            className="sv-deps__options"
            hidden={!listOpen}
          >
            {suggestions.map((commune, index) => (
              <li
                key={`${commune.dep}-${commune.name}`}
                id={optionId(index)}
                role="option"
                aria-selected={index === highlighted}
                // Garde le focus dans le champ : le clic choisit sans fermer la liste trop tôt.
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setHighlighted(index)}
                onClick={() => choose(commune)}
              >
                <span className="sv-deps__option-name">{commune.name}</span>
                <span className="sv-deps__option-meta">
                  {DEPARTEMENTS.find((departement) => departement.code === commune.dep)?.name} ·{" "}
                  {postalCode(commune, query)}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="sv-deps__answer" role="status">
          {found ? (
            <>
              <MapPin size={17} aria-hidden className="sv-deps__answer-icon" />
              Oui, nous intervenons à <strong>{found.name}</strong>, {IN_DEPARTEMENT[found.dep]}.{" "}
              <Link href={siteConfig.nav.quoteHref} className="sv-deps__answer-link">
                Demander mon étude gratuite
              </Link>
            </>
          ) : missing ? (
            <>
              Nous ne trouvons pas « {missing} » dans le Vaucluse, les Bouches-du-Rhône ou le Var :
              vérifiez l’orthographe, ou essayez le code postal.
            </>
          ) : null}
        </p>
      </div>

      <div className="sv-deps__tabs" role="group" aria-label="Choisir un département">
        {DEPARTEMENTS.map((departement, index) => (
          <button
            key={departement.code}
            type="button"
            className="sv-chip"
            aria-pressed={active === index}
            onClick={() => goTo(index)}
          >
            {departement.name}
          </button>
        ))}
      </div>

      <div ref={track} className="sv-deps__track">
        {DEPARTEMENTS.map((departement) => {
          const key = (name: string) => `${departement.code}:${name}`;
          const hotCity = departement.cities.find((city) => hot === key(city.name));
          const here = found?.dep === departement.code ? found : null;
          // Ville déjà nommée sur la carte : on garde son point exact et son nom s'allume.
          const named = here
            ? departement.cities.find((city) => city.name === here.name)
            : undefined;
          const marker = here ? (named ?? here) : null;

          return (
            <figure
              key={departement.code}
              className="sv-deps__slide"
              data-on={here ? "" : undefined}
            >
              <div className="sv-deps__map">
                <PhotoImage
                  slug={departement.slug}
                  alt={departement.alt}
                  widths={[640, 960, 1280]}
                  sizes="(min-width: 1024px) 30rem, 92vw"
                  width={DEPARTEMENT_IMAGE.width}
                  height={DEPARTEMENT_IMAGE.height}
                />
                {/* Noms des villes sur la carte (déjà dans la liste sous la carte : masqués aux lecteurs d'écran). */}
                {departement.cities.map((city) => (
                  <span
                    key={city.name}
                    className="sv-deps__label"
                    data-side={city.side}
                    data-wrap={city.wrap ? "" : undefined}
                    data-hot={hot === key(city.name) || named === city ? "" : undefined}
                    style={
                      {
                        ...at(city.x, city.y),
                        "--dy": city.dy ? `${city.dy}rem` : undefined,
                      } as CSSProperties
                    }
                    aria-hidden
                    {...hover(key(city.name))}
                  >
                    {/* Surligneur sur un <span> en ligne : il suit chaque ligne d'un nom coupé en deux. */}
                    <span className="sv-deps__label-text">{city.name}</span>
                  </span>
                ))}
                {hotCity ? (
                  <span className="sv-deps__ping" style={at(hotCity.x, hotCity.y)} aria-hidden />
                ) : null}
                {marker ? (
                  <span
                    className="sv-deps__marker"
                    // Nom écrit du côté où il ne cache aucun nom de la carte et reste à l'écran.
                    data-side={named ? undefined : markerSide(marker, departement.cities)}
                    style={at(marker.x, marker.y)}
                    aria-hidden
                  >
                    {named ? null : <span className="sv-deps__marker-name">{marker.name}</span>}
                  </span>
                ) : null}
                {/* Villes qui ont leur page : leur point sur la carte devient cliquable. */}
                {departement.cities
                  .filter((city) => city.href)
                  .map((city) => (
                    <Link
                      key={city.name}
                      href={city.href ?? "#"}
                      className="sv-deps__spot"
                      style={at(city.x, city.y)}
                    >
                      <span className="sr-only">{city.name}</span>
                    </Link>
                  ))}
              </div>
              <figcaption className="mt-2 text-center">
                <span className="font-display text-[1.45rem] font-extrabold text-terracotta">
                  {departement.name}
                </span>{" "}
                <span className="text-sm font-semibold text-olive-soft">({departement.code})</span>
                <ul className="mt-3 flex flex-wrap justify-center gap-x-1.5 gap-y-1.5">
                  {departement.cities.map((city) => {
                    const lit = hot === key(city.name) || named === city ? "" : undefined;
                    return (
                      <li key={city.name}>
                        {city.href ? (
                          <Link
                            href={city.href}
                            className={cn("sv-deps__city", "sv-deps__city--link")}
                            data-hot={lit}
                            {...hover(key(city.name))}
                          >
                            {city.name}
                          </Link>
                        ) : (
                          <span className="sv-deps__city" data-hot={lit} {...hover(key(city.name))}>
                            {city.name}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </figcaption>
            </figure>
          );
        })}
      </div>

      <div className="sv-deps__dots" aria-hidden>
        {DEPARTEMENTS.map((departement, index) => (
          <span key={departement.code} data-active={active === index ? "" : undefined} />
        ))}
      </div>
    </div>
  );
}
