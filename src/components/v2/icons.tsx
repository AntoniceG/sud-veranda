import type { SVGProps } from "react";
import type { IconKey } from "@/config/site.schema";

/**
 * Pictogrammes au trait des savoir-faire, dessinés pour le site (cohérents avec le logo : filets
 * fins, un soleil). Mappés explicitement depuis `iconKey` de site.config.ts.
 */
function Svg(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    />
  );
}

function VerandaIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <path d="M5 40h38" />
      <path d="M9 40V22l15-11 15 11v18" />
      <path d="M9 22h30" />
      <path d="M16 22v18M24 22v18M32 22v18" />
      <path d="M24 11v11" />
      <circle cx="38" cy="9" r="3" />
      <path d="M38 3.5v1M43.5 9h-1M42 5l-.7.7M34 5l.7.7" />
    </Svg>
  );
}

function ExtensionIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <path d="M5 40h38" />
      <path d="M7 40V20l11-8 11 8v20" />
      <path d="M29 40V27h13v13" />
      <path d="M27 27h17" />
      <path d="M33.5 27v13M38 27v13" />
      <path d="M13 40V30h6v10" />
    </Svg>
  );
}

function PergolaIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <path d="M5 41h38" />
      <path d="M9 41V16M39 41V16" />
      <path d="M6 16h36" />
      <path d="M9 16l6-6h24l-6 6" />
      <path d="M13 12.5l5 3.5M20 11l5 5M27 11l5 5M34 11l-5 5" opacity=".7" />
      <path d="M17 41v-7M31 41v-7M15 34h18" />
      <path d="M21 34v-4M27 34v-4" opacity=".7" />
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
