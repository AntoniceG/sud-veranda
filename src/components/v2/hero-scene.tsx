import type { CSSProperties } from "react";
import { seeded } from "@/lib/seeded";

/**
 * Scène illustrée du hero : villa provençale au soleil couchant, véranda éclairée de l'intérieur.
 * Elle remplace la photo tant que celle-ci n'est pas livrée (`hero.photo` dans site.config.ts) :
 * ce n'est PAS une photo de chantier. Les mouvements (soleil, nuages, cyprès, lavande, reflets
 * sur la vitre) sont en CSS pur, classes `.sc-*` de site.css.
 */

const rand = seeded(7);

const LAVENDER = Array.from({ length: 58 }, (_, i) => {
  const x = (i / 57) * 1700 - 50 + (rand() - 0.5) * 22;
  const y = 818 + rand() * 96;
  const scale = 0.75 + (y - 818) / 110;
  return { x, y, scale, delay: rand() * 4, tone: rand() > 0.5 ? "#7664A8" : "#5F5199" };
});

const CYPRESS = [
  { x: 214, h: 300, w: 22 },
  { x: 262, h: 230, w: 18 },
  { x: 1500, h: 330, w: 24 },
  { x: 1556, h: 262, w: 20 },
];

const SUN = { x: 1120, y: 552 };

// Tuiles du toit : lignes horizontales du faîtage vers l'égout, calculées sur la pente.
const ROOF_TILES = Array.from({ length: 9 }, (_, i) => {
  const y = 388 + i * 11;
  const spread = ((y - 372) / 106) * 335;
  return { y, x1: 625 - spread + 6, x2: 625 + spread - 6 };
});

export function HeroScene({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A9573A" />
          <stop offset=".36" stopColor="#DE9660" />
          <stop offset=".66" stopColor="#F3C98B" />
          <stop offset="1" stopColor="#FBE5B8" />
        </linearGradient>
        <radialGradient id="sc-glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#FFF1CC" stopOpacity=".95" />
          <stop offset=".35" stopColor="#FFDF9A" stopOpacity=".55" />
          <stop offset="1" stopColor="#FFDF9A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sc-wall" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#D6A877" />
          <stop offset=".6" stopColor="#E8C79C" />
          <stop offset="1" stopColor="#F2D9B1" />
        </linearGradient>
        <linearGradient id="sc-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D2B07E" />
          <stop offset="1" stopColor="#86654A" />
        </linearGradient>
        <linearGradient id="sc-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5F7C80" stopOpacity=".94" />
          <stop offset=".42" stopColor="#B9AE90" stopOpacity=".94" />
          <stop offset="1" stopColor="#FFC268" />
        </linearGradient>
        <linearGradient id="sc-glint" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".6" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="sc-spill" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#FFD27F" stopOpacity=".85" />
          <stop offset="1" stopColor="#FFD27F" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sc-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FBE5B8" stopOpacity="0" />
          <stop offset="1" stopColor="#FBE5B8" stopOpacity=".5" />
        </linearGradient>
        <pattern id="sc-tiles" width="24" height="11" patternUnits="userSpaceOnUse">
          <path
            d="M0 11 Q6 3 12 11 Q18 3 24 11"
            fill="none"
            stroke="#7E2F16"
            strokeOpacity=".4"
            strokeWidth="1.4"
          />
        </pattern>
        <clipPath id="sc-glass-clip">
          <path d="M960 592 L1190 476 L1420 592 V700 H960 Z" />
        </clipPath>
        <clipPath id="sc-above-ridge">
          <rect x="0" y="0" width="1600" height="590" />
        </clipPath>
      </defs>

      {/* Ciel et soleil */}
      <rect width="1600" height="900" fill="url(#sc-sky)" />
      <circle cx={SUN.x} cy={SUN.y} r="430" fill="url(#sc-glow)" className="sc-glow" />
      <g clipPath="url(#sc-above-ridge)">
        <g className="sc-rays" opacity=".13" fill="#FFF1CC">
          {Array.from({ length: 16 }, (_, i) => (
            <path
              key={i}
              d={`M${SUN.x} ${SUN.y} L${SUN.x - 34} ${SUN.y - 900} L${SUN.x + 34} ${SUN.y - 900} Z`}
              transform={`rotate(${i * 22.5 - 90} ${SUN.x} ${SUN.y})`}
            />
          ))}
        </g>
      </g>
      <circle cx={SUN.x} cy={SUN.y} r="56" fill="#FFF3D4" />
      {/* Les trois arcs du logo, autour du soleil. */}
      {[86, 118, 150].map((r, i) => (
        <circle
          key={r}
          cx={SUN.x}
          cy={SUN.y}
          r={r}
          fill="none"
          stroke="#FFF1CC"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={`${r * 4.2} ${r * 6.28}`}
          transform={`rotate(${-118 + i * 4} ${SUN.x} ${SUN.y})`}
          className="sc-sun-arc"
          style={{ "--arc": i } as CSSProperties}
        />
      ))}

      {/* Nuages */}
      <g fill="#FFF3DC">
        <ellipse className="sc-cloud sc-cloud-a" cx="420" cy="210" rx="190" ry="20" opacity=".34" />
        <ellipse className="sc-cloud sc-cloud-a" cx="540" cy="190" rx="120" ry="14" opacity=".3" />
        <ellipse className="sc-cloud sc-cloud-b" cx="1010" cy="300" rx="230" ry="16" opacity=".3" />
        <ellipse
          className="sc-cloud sc-cloud-c"
          cx="1380"
          cy="170"
          rx="170"
          ry="15"
          opacity=".36"
        />
      </g>

      {/* Oiseaux */}
      <g stroke="#6B3D2A" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity=".7">
        <path
          className="sc-bird"
          style={{ "--d": "0s" } as CSSProperties}
          d="M760 330 q10 -12 20 0 q10 -12 20 0"
        />
        <path
          className="sc-bird"
          style={{ "--d": "-3s" } as CSSProperties}
          d="M810 350 q7 -9 14 0 q7 -9 14 0"
        />
        <path
          className="sc-bird"
          style={{ "--d": "-6s" } as CSSProperties}
          d="M720 360 q6 -8 12 0 q6 -8 12 0"
        />
      </g>

      {/* Collines : massif lointain (type Sainte-Victoire), garrigue, premier plan */}
      <path
        d="M0 612 L120 572 L250 532 L370 478 L470 436 L545 412 L600 430 L690 466 L790 514 L900 546 L1010 566 L1180 590 L1340 574 L1480 548 L1600 530 V900 H0 Z"
        fill="#C28A6A"
        opacity=".78"
      />
      <path
        d="M0 640 C 210 604 430 640 650 622 S 1010 596 1250 636 S 1500 612 1600 600 V900 H0 Z"
        fill="#9A7457"
      />
      <path d="M0 690 C 260 654 520 696 800 686 S 1300 660 1600 696 V900 H0 Z" fill="#69694A" />
      {/* Pin parasol */}
      <g fill="#3B4228">
        <path d="M118 560 L124 500 L130 560 Z" />
        <ellipse cx="124" cy="494" rx="70" ry="18" />
        <ellipse cx="96" cy="486" rx="42" ry="12" />
        <ellipse cx="150" cy="484" rx="40" ry="11" />
      </g>
      {/* Oliviers et buissons */}
      <g fill="#4C5836">
        {[
          [70, 700, 34],
          [150, 708, 28],
          [1040, 690, 24],
          [1450, 690, 36],
          [1330, 700, 26],
        ].map(([x, y, r]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={r! * 1.4} ry={r} />
        ))}
      </g>

      {/* Terrasse */}
      <rect x="0" y="728" width="1600" height="172" fill="url(#sc-ground)" />
      <g stroke="#7A5A3F" strokeOpacity=".28" strokeWidth="1.2">
        {Array.from({ length: 7 }, (_, i) => (
          <line
            key={i}
            x1="0"
            x2="1600"
            y1={742 + i * i * 4 + i * 8}
            y2={742 + i * i * 4 + i * 8}
          />
        ))}
      </g>

      {/* Villa */}
      <g>
        {/* Cyprès à gauche, derrière la villa */}
        {CYPRESS.slice(0, 2).map((c) => (
          <g key={c.x} transform={`translate(${c.x} ${728 - c.h})`}>
            <g className="sc-sway" style={{ "--d": `${c.x % 5}s` } as CSSProperties}>
              <path
                d={`M0 0 C ${c.w} ${c.h * 0.16} ${c.w * 1.1} ${c.h * 0.5} ${c.w} ${c.h} L ${-c.w} ${c.h} C ${-c.w * 1.1} ${c.h * 0.5} ${-c.w} ${c.h * 0.16} 0 0 Z`}
                fill="#222B1B"
              />
            </g>
          </g>
        ))}

        <rect x="320" y="474" width="610" height="256" fill="url(#sc-wall)" />
        <rect x="320" y="700" width="610" height="30" fill="#BC9770" />
        {/* Toit en tuiles */}
        <path d="M288 482 L625 372 L962 482 V496 H288 Z" fill="#B5532F" />
        <path d="M288 482 L625 372 L962 482 V496 H288 Z" fill="url(#sc-tiles)" />
        {ROOF_TILES.map((tile) => (
          <line
            key={tile.y}
            x1={tile.x1}
            x2={tile.x2}
            y1={tile.y}
            y2={tile.y}
            stroke="#7E2F16"
            strokeOpacity=".22"
          />
        ))}
        <path
          d="M288 482 L625 372 L962 482"
          fill="none"
          stroke="#D0714A"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <rect x="288" y="490" width="674" height="9" fill="#8E3A1C" opacity=".55" />
        {/* Cheminée */}
        <rect x="424" y="398" width="42" height="74" fill="#D9AE80" />
        <rect x="418" y="390" width="54" height="10" fill="#B5532F" />

        {/* Fenêtres à volets sauge */}
        {[380, 500, 768].map((x, i) => (
          <g key={x}>
            <rect x={x - 34} y="536" width="30" height="108" fill="#7E8F6B" />
            <rect x={x + 68} y="536" width="30" height="108" fill="#7E8F6B" />
            <path
              d={`M${x - 34} 560h30M${x - 34} 584h30M${x - 34} 608h30M${x + 68} 560h30M${x + 68} 584h30M${x + 68} 608h30`}
              stroke="#5E6E50"
              strokeWidth="1.5"
            />
            <rect x={x} y="536" width="64" height="108" fill="#F6EAD3" />
            <rect x={x + 6} y="542" width="52" height="96" fill={i === 2 ? "#FFD58A" : "#5A6E73"} />
            {i === 2 ? null : <path d={`M${x + 6} 542 l52 0 l-52 58z`} fill="#fff" opacity=".12" />}
            <path d={`M${x + 32} 542v96M${x + 6} 590h52`} stroke="#F6EAD3" strokeWidth="3" />
          </g>
        ))}
        {/* Porte en arc */}
        <path d="M632 730 V620 a42 42 0 0 1 84 0 V730 Z" fill="#5C3D2A" />
        <path d="M674 578 V730" stroke="#3E281B" strokeWidth="2" />
        <circle cx="662" cy="672" r="3" fill="#E4B342" />
      </g>

      {/* Lueur de la véranda sur la terrasse */}
      <ellipse className="sc-spill" cx="1190" cy="752" rx="330" ry="46" fill="url(#sc-spill)" />

      {/* Véranda : façade vitrée, structure aluminium, éclairée de l'intérieur */}
      <g>
        <path d="M960 592 L1190 476 L1420 592 V700 H960 Z" fill="url(#sc-glass)" />
        {/* Intérieur : suspensions, table et chaises, plante */}
        <g clipPath="url(#sc-glass-clip)">
          {/* Fond de la pièce : un mur chaud assombri, pour que la lumière intérieure ressorte. */}
          <rect x="960" y="604" width="460" height="100" fill="#5A3826" opacity=".42" />
          <path d="M1010 596 L1190 500 L1370 596 Z" fill="#FFE9C2" opacity=".16" />
          <g stroke="#3A2B22" strokeOpacity=".5" strokeWidth="1.5">
            <line x1="1130" y1="480" x2="1130" y2="560" />
            <line x1="1250" y1="480" x2="1250" y2="570" />
          </g>
          <circle cx="1130" cy="566" r="12" fill="#FFF3C8" />
          <circle cx="1250" cy="576" r="12" fill="#FFF3C8" />
          <circle cx="1130" cy="566" r="46" fill="url(#sc-spill)" className="sc-lamp" />
          <circle cx="1250" cy="576" r="46" fill="url(#sc-spill)" className="sc-lamp" />
          <g fill="#3A2B22" opacity=".62">
            <rect x="1110" y="650" width="160" height="9" rx="2" />
            <rect x="1130" y="659" width="6" height="41" />
            <rect x="1244" y="659" width="6" height="41" />
            <rect x="1090" y="664" width="30" height="7" rx="2" />
            <rect x="1096" y="671" width="5" height="29" />
            <rect x="1090" y="634" width="6" height="34" />
            <rect x="1262" y="664" width="30" height="7" rx="2" />
            <rect x="1284" y="671" width="5" height="29" />
            <rect x="1286" y="634" width="6" height="34" />
            <rect x="1366" y="662" width="30" height="38" rx="3" />
            <path d="M1381 662 q-30 -30 -26 -52 q22 14 26 52 q4 -34 30 -46 q4 24 -30 46z" />
          </g>
          {/* Reflets : un voile de lumière traverse la vitre */}
          <rect
            className="sc-glint"
            x="-260"
            y="440"
            width="150"
            height="300"
            fill="url(#sc-glint)"
            transform="skewX(-20)"
          />
          <rect
            className="sc-glint sc-glint-2"
            x="-260"
            y="440"
            width="60"
            height="300"
            fill="url(#sc-glint)"
            transform="skewX(-20)"
          />
        </g>

        {/* Ossature aluminium */}
        <g fill="none" stroke="#1F211C" strokeLinejoin="round" strokeLinecap="square">
          <path d="M954 598 L1190 474 L1426 598" strokeWidth="8" />
          <path d="M960 592 V704 M1420 592 V704" strokeWidth="7" />
          <path d="M954 704 H1426" strokeWidth="9" />
          {[1052, 1144, 1236, 1328].map((x) => (
            <path key={x} d={`M${x} 592 V700`} strokeWidth="4" />
          ))}
          <path d="M960 640 H1420" strokeWidth="3" />
          <path d="M960 596 H1420" strokeWidth="5" />
          {[1050, 1120, 1190, 1260, 1330].map((x) => (
            <path key={x} d={`M1190 476 L${x} 596`} strokeWidth={x === 1190 ? 4 : 3} />
          ))}
          <path d="M1074 536 H1306" strokeWidth="3" opacity=".8" />
        </g>
        {/* Lanterneau sur le faîtage */}
        <path d="M1172 478 L1190 462 L1208 478 Z" fill="#1F211C" />
      </g>

      {/* Cyprès à droite et pots d'olivier */}
      {CYPRESS.slice(2).map((c) => (
        <g key={c.x} transform={`translate(${c.x} ${770 - c.h})`}>
          <g className="sc-sway" style={{ "--d": `${c.x % 4}s` } as CSSProperties}>
            <path
              d={`M0 0 C ${c.w} ${c.h * 0.16} ${c.w * 1.1} ${c.h * 0.5} ${c.w} ${c.h} L ${-c.w} ${c.h} C ${-c.w * 1.1} ${c.h * 0.5} ${-c.w} ${c.h * 0.16} 0 0 Z`}
              fill="#1D2517"
            />
          </g>
        </g>
      ))}
      <g>
        <path d="M900 770 h54 l-8 52 h-38 z" fill="#B5532F" />
        <path d="M900 770 h54" stroke="#D0714A" strokeWidth="4" />
        <path d="M927 770 v-50" stroke="#4A3B2A" strokeWidth="5" />
        <g className="sc-sway" style={{ "--d": "1s" } as CSSProperties}>
          <ellipse cx="927" cy="706" rx="40" ry="26" fill="#6B7A52" />
          <ellipse cx="906" cy="716" rx="24" ry="15" fill="#7C8B60" />
          <ellipse cx="950" cy="712" rx="24" ry="15" fill="#5C6A45" />
        </g>
      </g>

      {/* Lavande au premier plan */}
      <g>
        {LAVENDER.map((l, i) => (
          <g
            key={i}
            transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) scale(${l.scale.toFixed(2)})`}
          >
            <g className="sc-sway" style={{ "--d": `${l.delay.toFixed(2)}s` } as CSSProperties}>
              <path
                d="M0 0 q-7 -28 -12 -54 M0 0 q-2 -34 0 -62 M0 0 q7 -30 13 -52 M0 0 q-12 -22 -22 -40 M0 0 q12 -22 21 -42"
                stroke="#55623C"
                strokeWidth="2.2"
                fill="none"
                strokeLinecap="round"
              />
              <g fill={l.tone}>
                <ellipse cx="-12" cy="-60" rx="3.6" ry="13" />
                <ellipse cx="0" cy="-68" rx="3.8" ry="14" />
                <ellipse cx="13" cy="-58" rx="3.6" ry="13" />
                <ellipse cx="-22" cy="-46" rx="3.2" ry="11" />
                <ellipse cx="21" cy="-48" rx="3.2" ry="11" />
              </g>
            </g>
          </g>
        ))}
      </g>

      {/* Brume dorée à l'horizon et légère vignette */}
      <rect x="0" y="470" width="1600" height="300" fill="url(#sc-haze)" />
    </svg>
  );
}
