import type { CSSProperties } from "react";
import { PhotoImage } from "@/components/v2/photo-image";
import { siteConfig } from "@/config/site.config";

/**
 * Zones de la photo du hero qui bougent. Coordonnées en % de la photo (pas de l'écran) : le cadre
 * `.sv-photo` garde toujours le format de l'image, donc elles restent justes à toute taille.
 *
 * - `box`  : rectangle découpé (gauche, haut, largeur, hauteur)
 * - `mask` : voile doux qui estompe les bords du rectangle (le reste de la photo reste fixe)
 * - `origin` : point d'articulation, en % du rectangle (le pied de l'arbre)
 * - `amp` : amplitude en degrés ; `dur` : durée d'un aller-retour ; `skew` : inclinaison au lieu de rotation
 *
 * Ces repères valent pour la photo `hero` actuelle. Avec une autre photo, les recalculer
 * (grille de repérage : voir README).
 */
interface SwayZone {
  id: string;
  box: { l: number; t: number; w: number; h: number };
  mask: string;
  origin: string;
  amp: number;
  dur: number;
  delay: number;
  skew?: boolean;
}

const ELLIPSE = "radial-gradient(ellipse 50% 50% at 50% 50%, #000 52%, transparent 100%)";

const ZONES: readonly SwayZone[] = [
  // Olivier au premier plan : la voûte de feuillage, articulée près du tronc.
  {
    id: "olivier-feuillage",
    box: { l: 0, t: 0, w: 44, h: 44 },
    mask: "radial-gradient(ellipse 52% 50% at 56% 34%, #000 46%, transparent 100%)",
    origin: "8% 82%",
    amp: 0.55,
    dur: 7.4,
    delay: -1.2,
  },
  // Rosier grimpant sous l'olivier.
  {
    id: "rosier",
    box: { l: 2, t: 18, w: 24, h: 36 },
    mask: ELLIPSE,
    origin: "50% 0%",
    amp: 0.6,
    dur: 5.8,
    delay: -3.1,
  },
  // Petit cyprès.
  {
    id: "cypres-petit",
    box: { l: 78, t: 12, w: 7.5, h: 28 },
    mask: ELLIPSE,
    origin: "50% 100%",
    amp: 0.8,
    dur: 4.9,
    delay: -0.6,
    skew: true,
  },
  // Grand cyprès.
  {
    id: "cypres-grand",
    box: { l: 89.5, t: 0, w: 9, h: 70 },
    mask: ELLIPSE,
    origin: "50% 100%",
    amp: 0.55,
    dur: 6.6,
    delay: -2.4,
    skew: true,
  },
  // Olivier de droite.
  {
    id: "olivier-droite",
    box: { l: 83.5, t: 42, w: 13.5, h: 28 },
    mask: ELLIPSE,
    origin: "50% 100%",
    amp: 0.8,
    dur: 5.3,
    delay: -4.0,
  },
  // Olivier en pot.
  {
    id: "olivier-pot",
    box: { l: 17, t: 55, w: 13, h: 18 },
    mask: ELLIPSE,
    origin: "50% 100%",
    amp: 1,
    dur: 5.9,
    delay: -1.8,
  },
  // Lavande du premier plan : balancement un peu plus vif, couché sur le sol.
  {
    id: "lavande",
    box: { l: 61, t: 77, w: 39, h: 23 },
    mask: "linear-gradient(0deg, #000 50%, transparent 100%)",
    origin: "50% 100%",
    amp: 0.9,
    dur: 4.3,
    delay: -2.9,
    skew: true,
  },
];

function zoneStyle(zone: SwayZone): CSSProperties {
  const { l, t, w, h } = zone.box;
  return {
    left: `${l}%`,
    top: `${t}%`,
    width: `${w}%`,
    height: `${h}%`,
    // Le calque affiche la portion de la photo qui se trouve sous lui.
    backgroundSize: `${10000 / w}% ${10000 / h}%`,
    backgroundPosition: `${(l / (100 - w)) * 100}% ${(t / (100 - h)) * 100}%`,
    WebkitMaskImage: zone.mask,
    maskImage: zone.mask,
    transformOrigin: zone.origin,
    "--amp": `${zone.amp}deg`,
    "--dur": `${zone.dur}s`,
    "--delay": `${zone.delay}s`,
  } as CSSProperties;
}

/** Photo plein cadre du hero, avec les arbres, la lavande et les fleurs qui bougent doucement. */
export function HeroPhoto() {
  const { photo } = siteConfig.hero;

  return (
    <div className="sv-hero__media">
      <div className="sv-depth sv-depth--back">
        <div className="sv-photo" style={{ "--fx": photo.focusX } as CSSProperties}>
          <PhotoImage
            slug={photo.slug}
            alt={photo.alt}
            widths={[828, 1200, 1672]}
            sizes="(min-width: 900px) max(100vw, 178svh), 110svh"
            priority
          />
          {ZONES.map((zone) => (
            <i
              key={zone.id}
              className="sv-sway"
              aria-hidden
              data-skew={zone.skew ? "" : undefined}
              style={zoneStyle(zone)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Avant-plans flous du hero : le feuillage de l'olivier en haut à gauche et la lavande en bas à
 * droite, agrandis et flous (fabriqués par `npm run assets:profondeur`). Ils se déplacent plus vite
 * que la photo au défilement, comme une branche floue devant l'objectif : c'est la profondeur.
 * À placer au-dessus du voile et sous le texte.
 */
export function HeroFront() {
  return (
    <div className="sv-hero__front" aria-hidden>
      <div className="sv-depth sv-depth--front">
        {(
          [
            ["hero-avant-haut-gauche", "sv-front sv-front--tl"],
            ["hero-avant-bas-droite", "sv-front sv-front--br"],
          ] as const
        ).map(([slug, className]) => (
          <picture key={slug} className={className}>
            <source type="image/avif" srcSet={`/img/photos/${slug}.avif`} />
            <source type="image/webp" srcSet={`/img/photos/${slug}.webp`} />
            <img
              src={`/img/photos/${slug}.webp`}
              alt=""
              width={1000}
              height={800}
              decoding="async"
            />
          </picture>
        ))}
      </div>
    </div>
  );
}
