import type { RealisationKind, RealisationTone } from "@/lib/v2/realisations";

/**
 * Illustrations d'exemple du bandeau de réalisations (maquette) : mêmes codes graphiques que la
 * scène du hero. Elles servent de repère tant que les photos de chantier ne sont pas livrées.
 */
interface Palette {
  skyTop: string;
  skyBottom: string;
  wall: string;
  wallShade: string;
  roof: string;
  hill: string;
  ground: string;
  glassTop: string;
}

const TONES: Record<RealisationTone, Palette> = {
  or: {
    skyTop: "#E3A06A",
    skyBottom: "#F7D9A2",
    wall: "#EBCB9F",
    wallShade: "#D6A877",
    roof: "#B5532F",
    hill: "#B98A68",
    ground: "#CDAA78",
    glassTop: "#5F7C80",
  },
  ciel: {
    skyTop: "#A6BFCB",
    skyBottom: "#EEE6D4",
    wall: "#F0E7D8",
    wallShade: "#DDD1BC",
    roof: "#A98068",
    hill: "#9FB1A5",
    ground: "#CFC0A4",
    glassTop: "#6C8794",
  },
  rose: {
    skyTop: "#D58E85",
    skyBottom: "#F6D4B6",
    wall: "#EBC6A8",
    wallShade: "#D5A687",
    roof: "#A9482B",
    hill: "#A87A7E",
    ground: "#C8A27C",
    glassTop: "#6A7C86",
  },
  olive: {
    skyTop: "#B3B58E",
    skyBottom: "#F0E8C6",
    wall: "#E4D6B6",
    wallShade: "#CDBE98",
    roof: "#9E4A2B",
    hill: "#7C8460",
    ground: "#BFA677",
    glassTop: "#667B73",
  },
};

const ALU = "#23251F";
const WOOD = "#8A5A34";

function House({ p }: { p: Palette }) {
  return (
    <g>
      <rect x="-10" y="214" width="196" height="186" fill={p.wall} />
      <rect x="150" y="214" width="36" height="186" fill={p.wallShade} opacity=".45" />
      <path d="M-24 218 L86 148 L206 218 V228 H-24 Z" fill={p.roof} />
      <path
        d="M-24 218 L86 148 L206 218"
        fill="none"
        stroke="#fff"
        strokeOpacity=".18"
        strokeWidth="4"
      />
      {[22, 112].map((x) => (
        <g key={x}>
          <rect x={x} y="262" width="40" height="66" fill="#F6EAD3" />
          <rect x={x + 4} y="266" width="32" height="58" fill={p.glassTop} />
          <path d={`M${x + 20} 266v58M${x + 4} 296h32`} stroke="#F6EAD3" strokeWidth="2" />
          <rect x={x - 18} y="262" width="16" height="66" fill="#7E8F6B" />
          <rect x={x + 42} y="262" width="16" height="66" fill="#7E8F6B" />
        </g>
      ))}
    </g>
  );
}

function VerandaFront({
  p,
  frame,
  thick,
  id,
}: {
  p: Palette;
  frame: string;
  thick: number;
  id: string;
}) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.glassTop} stopOpacity=".95" />
          <stop offset=".45" stopColor="#CDBE9C" />
          <stop offset="1" stopColor="#FFC76E" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <path d="M180 336 L286 266 L392 336 V398 H180 Z" />
        </clipPath>
      </defs>
      <path d="M180 336 L286 266 L392 336 V398 H180 Z" fill={`url(#${id}-glass)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <rect x="180" y="352" width="212" height="46" fill="#5A3826" opacity=".38" />
        <circle cx="262" cy="326" r="7" fill="#FFF3C8" />
        <circle cx="318" cy="332" r="7" fill="#FFF3C8" />
        <rect x="244" y="372" width="86" height="6" rx="2" fill="#3A2B22" opacity=".6" />
        <rect x="256" y="378" width="4" height="20" fill="#3A2B22" opacity=".6" />
        <rect x="314" y="378" width="4" height="20" fill="#3A2B22" opacity=".6" />
        <rect
          x="-300"
          y="250"
          width="60"
          height="180"
          fill="#fff"
          opacity=".22"
          transform="skewX(-20) translate(560 0)"
        />
      </g>
      <g fill="none" stroke={frame} strokeLinejoin="round" strokeLinecap="square">
        <path d="M176 340 L286 262 L396 340" strokeWidth={thick + 2} />
        <path d="M180 336 V402 M392 336 V402" strokeWidth={thick} />
        <path d="M176 400 H396" strokeWidth={thick + 2} />
        {[233, 286, 339].map((x) => (
          <path key={x} d={`M286 266 L${x} 338 V398`} strokeWidth={thick - 1} />
        ))}
        <path d="M180 338 H392" strokeWidth={thick - 1} />
      </g>
    </g>
  );
}

function ExtensionFront({ p, id }: { p: Palette; id: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.glassTop} stopOpacity=".92" />
          <stop offset=".5" stopColor="#D9C59D" />
          <stop offset="1" stopColor="#FFC76E" />
        </linearGradient>
      </defs>
      <rect x="178" y="296" width="216" height="104" fill="#F4EEE2" />
      <rect x="170" y="282" width="232" height="16" fill="#FBF7EE" />
      <rect x="170" y="296" width="232" height="6" fill="#000" opacity=".12" />
      <rect x="198" y="314" width="176" height="82" fill={`url(#${id}-glass)`} />
      <rect x="198" y="360" width="176" height="36" fill="#5A3826" opacity=".38" />
      <circle cx="286" cy="334" r="7" fill="#FFF3C8" />
      <rect x="250" y="372" width="72" height="6" rx="2" fill="#3A2B22" opacity=".6" />
      <rect x="260" y="378" width="4" height="18" fill="#3A2B22" opacity=".6" />
      <rect x="308" y="378" width="4" height="18" fill="#3A2B22" opacity=".6" />
      <g stroke={ALU} strokeWidth="4" fill="none">
        <rect x="198" y="314" width="176" height="82" />
        <path d="M257 314v82M316 314v82" strokeWidth="3" />
      </g>
      <rect x="170" y="282" width="232" height="16" fill="none" stroke="#fff" strokeOpacity=".5" />
    </g>
  );
}

function Interior({ p, id }: { p: Palette; id: string }) {
  const cols = [0, 1, 2];
  const rows = [0, 1, 2, 3];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-view`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill={p.wall} />
      <rect y="410" width="400" height="90" fill={p.ground} />
      <rect x="86" y="96" width="228" height="290" fill={`url(#${id}-view)`} />
      <circle cx="240" cy="250" r="26" fill="#FFF3D4" />
      <path d="M86 300 C 150 270 230 300 314 282 V386 H86 Z" fill={p.hill} opacity=".8" />
      <g stroke={ALU} strokeWidth="5" fill="none">
        <rect x="86" y="96" width="228" height="290" />
        {cols.slice(1).map((c) => (
          <path key={c} d={`M${86 + (228 / 3) * c} 96V386`} />
        ))}
        {rows.slice(1).map((r) => (
          <path key={r} d={`M86 ${96 + (290 / 4) * r}H314`} />
        ))}
      </g>
      <g fill="#fff" opacity=".2">
        <path d="M110 396 L180 396 L150 470 L60 470 Z" />
        <path d="M200 396 L270 396 L240 470 L150 470 Z" opacity=".7" />
      </g>
      <g fill="#3A2B22" opacity=".7">
        <rect x="318" y="350" width="34" height="56" rx="4" />
        <path d="M335 350 q-30 -34 -24 -60 q24 16 24 60 q4 -38 32 -50 q6 28 -32 50z" />
      </g>
    </g>
  );
}

export function RealisationArt({
  kind,
  tone,
  id,
}: {
  kind: RealisationKind;
  tone: RealisationTone;
  id: string;
}) {
  const p = TONES[tone];
  const uid = `ra-${id}`;

  if (kind === "verriere") {
    return (
      <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden focusable="false">
        <Interior p={p} id={uid} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden focusable="false">
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id={`${uid}-sun`}>
          <stop offset="0" stopColor="#FFF1CC" stopOpacity=".9" />
          <stop offset="1" stopColor="#FFF1CC" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.ground} />
          <stop offset="1" stopColor="#7C5E44" />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill={`url(#${uid}-sky)`} />
      <circle cx="310" cy="190" r="110" fill={`url(#${uid}-sun)`} />
      <circle cx="310" cy="190" r="26" fill="#FFF3D4" />
      <path
        d="M0 330 L90 290 L170 262 L230 280 L330 300 L400 286 V420 H0 Z"
        fill={p.hill}
        opacity=".8"
      />
      <path d="M0 360 C 90 340 200 372 400 346 V420 H0 Z" fill="#69694A" opacity=".85" />
      <rect y="398" width="400" height="102" fill={`url(#${uid}-ground)`} />
      <g fill="#222B1B">
        <path d="M368 400 C 376 360 378 320 372 262 C 366 320 362 360 368 400 Z" />
      </g>
      <House p={p} />
      {kind === "extension" ? (
        <ExtensionFront p={p} id={uid} />
      ) : (
        <VerandaFront
          p={p}
          frame={kind === "veranda-bois" ? WOOD : ALU}
          thick={kind === "veranda-bois" ? 7 : 4}
          id={uid}
        />
      )}
      <g>
        {[20, 60, 100, 150, 300, 340, 380].map((x, i) => (
          <g key={x} transform={`translate(${x} ${448 + (i % 3) * 14})`}>
            <path
              d="M0 0 q-5 -22 -8 -40 M0 0 q-1 -26 0 -46 M0 0 q5 -22 9 -38"
              stroke="#55623C"
              strokeWidth="2"
              fill="none"
            />
            <g fill="#6B5B9F">
              <ellipse cx="-8" cy="-44" rx="3" ry="10" />
              <ellipse cx="0" cy="-50" rx="3" ry="11" />
              <ellipse cx="9" cy="-42" rx="3" ry="10" />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
