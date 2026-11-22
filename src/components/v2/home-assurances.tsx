import type { ReactNode } from "react";
import { siteConfig } from "@/config/site.config";
import { FRANCE_PATH } from "@/lib/v2/france";

/**
 * Engagements sous le hero : un seul fil qui court d'un bout à l'autre et se plie en quatre
 * pictogrammes (10 ans, démarches, interlocuteur, France). Le fil se dessine au défilement (timeline
 * de vue CSS, voir `.sv-wire` dans site.css) ; sans cette fonction, il est simplement tracé.
 *
 * Chaque cellule est un petit dessin de 400 x 210 dont la ligne de base (y = 168) est la même
 * partout : posées côte à côte, les cellules forment un fil continu.
 */

const BASE = 168;

/** Un tracé du fil, rendu en tube : arête sombre, âme terracotta, reflet clair. */
function Wire({ d, fill }: { d: string; fill?: string }) {
  return (
    <>
      <path d={d} pathLength={1} data-draw className="sv-wire__edge" fill={fill ?? "none"} />
      <path d={d} pathLength={1} data-draw className="sv-wire__core" />
      <path d={d} pathLength={1} data-draw className="sv-wire__light" />
    </>
  );
}

/** Fil qui avance doucement entre deux pictogrammes. */
const run = (from: number, to: number, wave = 3) =>
  `M${from} ${BASE} C${from + (to - from) * 0.3} ${BASE - wave} ${from + (to - from) * 0.65} ${BASE + wave} ${to} ${BASE}`;

function IconTen() {
  return (
    <>
      <defs>
        <radialGradient id="wire-sun" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#F6DFA3" />
          <stop offset="1" stopColor="#E4B342" stopOpacity=".78" />
        </radialGradient>
      </defs>
      {/* Le soleil, derrière le zéro. */}
      <circle cx="252" cy="88" r="54" fill="url(#wire-sun)" data-fade />
      <Wire d={`M0 ${BASE} H124 V78 L103 96`} />
      <Wire d="M156 118 a50 50 0 1 0 100 0 a50 50 0 1 0 -100 0" />
      <Wire d={run(206, 400)} />
    </>
  );
}

function IconPanels() {
  return (
    <>
      <Wire d={run(0, 150)} />
      {/* Deux battants qui s'ouvrent : démarches menées pour vous. */}
      <Wire d="M120 150 L134 76 L218 60 L204 150 Z" />
      <Wire d={`M150 ${BASE} L164 94 L248 78 L234 ${BASE} Z`} fill="var(--ivory)" />
      <Wire d={run(234, 400)} />
    </>
  );
}

function IconPerson() {
  return (
    <>
      <Wire d={run(0, 128)} />
      <Wire d="M174 52 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0" />
      <Wire d={`M128 ${BASE} A72 72 0 0 1 272 ${BASE}`} />
      <Wire d={`M164 ${BASE} A36 36 0 0 1 236 ${BASE}`} />
      <Wire d={run(272, 400)} />
    </>
  );
}

function IconFrance() {
  const { logo } = siteConfig.certifications.madeInFrance;
  return (
    <>
      <Wire d={run(0, 400, 2)} />
      {logo ? (
        <image href={logo.src} x="146" y="54" width="108" height="108" aria-label={logo.alt} />
      ) : (
        // L'Hexagone, posé sur la ligne de base (sud de la France au niveau du fil).
        <g transform={`translate(200 ${BASE}) scale(0.215) translate(-312 -558)`}>
          <path
            d={FRANCE_PATH}
            pathLength={1}
            data-draw
            className="sv-wire__edge"
            fill="var(--ivory)"
          />
          <path d={FRANCE_PATH} pathLength={1} data-draw className="sv-wire__core" />
          <path d={FRANCE_PATH} pathLength={1} data-draw className="sv-wire__light" />
        </g>
      )}
    </>
  );
}

interface Engagement {
  label: string;
  icon: ReactNode;
  enabled: boolean;
}

const ENGAGEMENTS: readonly Engagement[] = [
  {
    label: "Garantie 10 ans",
    icon: <IconTen />,
    enabled: siteConfig.certifications.decennale.enabled,
  },
  { label: "Démarches accompagnées", icon: <IconPanels />, enabled: true },
  { label: "Interlocuteur dédié", icon: <IconPerson />, enabled: true },
  { label: "Fabrication française", icon: <IconFrance />, enabled: true },
].filter((engagement) => engagement.enabled);

export function HomeAssurances() {
  const last = ENGAGEMENTS.length - 1;

  return (
    <section className="sv-wire bg-ivory pt-16 pb-6 md:pt-20 md:pb-10" aria-label="Nos engagements">
      <div className="container-page">
        <ul className="sv-wire__row grid sm:grid-cols-2 lg:grid-cols-4">
          {ENGAGEMENTS.map((engagement, index) => (
            <li
              key={engagement.label}
              className="sv-wire__cell"
              style={{ "--i": index } as React.CSSProperties}
            >
              <svg
                viewBox="0 0 400 210"
                className="sv-wire__svg"
                aria-hidden
                focusable="false"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {engagement.icon}
                {/* Petits repères aux deux extrémités du fil. */}
                {index === 0 ? (
                  <path d={`M30 ${BASE - 13} V${BASE + 13}`} className="sv-wire__tick" />
                ) : null}
                {index === last ? (
                  <path d={`M370 ${BASE - 13} V${BASE + 13}`} className="sv-wire__tick" />
                ) : null}
              </svg>
              <p className="sv-wire__label">{engagement.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
