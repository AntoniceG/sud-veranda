import { useId, type SVGProps } from "react";
import type { IconKey } from "@/config/site.schema";

/**
 * Pictogrammes des savoir-faire, dessinés pour le site (cohérents avec le logo et la signature des
 * engagements) : un trait terracotta net pour la structure, des filets fins pour les vitrages, et le
 * soleil — le même rond doré — derrière la construction. Mappés explicitement depuis `iconKey` de
 * site.config.ts. La classe `sv-icon__sun` permet de faire glisser le soleil au survol (voir site.css).
 */
function Svg(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    />
  );
}

/** Le rond doré, dégradé du clair au doré (comme le soleil du « 10 ans »), posé derrière le dessin. */
function Sun({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const id = `sun-${useId().replace(/:/g, "")}`;
  return (
    <g className="sv-icon__sun" stroke="none">
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#F8E4AE" />
          <stop offset="1" stopColor="#E4B342" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
    </g>
  );
}

/** Trait fin : vitrages, montants secondaires. */
function Thin(props: SVGProps<SVGPathElement>) {
  return <path strokeWidth="1" opacity=".6" {...props} />;
}

function VerandaIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <Sun cx={35} cy={12.5} r={7} />
      {/* Toit à deux pans, murs et soubassement. */}
      <path d="M5.5 22.5 24 9l18.5 13.5" />
      <path d="M9.5 22.5V40M38.5 22.5V40M4.5 40h39" />
      <path d="M9.5 22.5h29" />
      {/* Vitrages : montants, traverse, chevrons du toit. */}
      <Thin d="M16.5 22.5V40M24 9v31M31.5 22.5V40" />
      <Thin d="M9.5 30.5h29" />
      <Thin d="M24 9 15 22.5M24 9l9 13.5" />
    </Svg>
  );
}

function ExtensionIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <Sun cx={36} cy={15} r={7} />
      {/* La maison, et son extension vitrée à toit plat. */}
      <path d="M4.5 40h39" />
      <path d="M7 40V22.5L18 14l11 8.5V40" />
      <path d="M26.5 28.5h18M29.5 28.5V40M42 28.5V40" />
      <path d="M12.5 40V31.5h6V40" />
      <Thin d="M33.7 28.5V40M37.8 28.5V40" />
      <Thin d="M21.5 27.5h4.5v5h-4.5z" />
    </Svg>
  );
}

function PergolaIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <Sun cx={35} cy={11} r={6.5} />
      {/* Poteaux, poutres et lames orientables. */}
      <path d="M4.5 41h39" />
      <path d="M9 41V19M39 41V19" />
      <path d="M6 19h36M7 14.5h34" />
      <Thin d="M12 14.5V19M17 14.5V19M22 14.5V19M27 14.5V19M32 14.5V19M37 14.5V19" />
      {/* Un salon d'été dessous. */}
      <path d="M17 41v-7M31 41v-7M14.5 34h19" />
      <Thin d="M21 34v-3.5M27 34v-3.5" />
    </Svg>
  );
}

const ICONS: Record<IconKey, (props: SVGProps<SVGSVGElement>) => React.JSX.Element> = {
  veranda: VerandaIcon,
  extension: ExtensionIcon,
  pergola: PergolaIcon,
};

export function ServiceIcon({ name, ...props }: { name: IconKey } & SVGProps<SVGSVGElement>) {
  const Icon = ICONS[name];
  return <Icon {...props} />;
}
