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

function VerriereIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <rect x="8" y="8" width="32" height="32" rx="1.5" />
      <path d="M24 8v32M8 24h32M16 8v32M32 8v32" />
      <path d="M8 16h32M8 32h32" opacity=".45" />
      <path d="M12 12l5 5M12 18l3 3" opacity=".7" />
    </Svg>
  );
}

const ICONS: Record<IconKey, (props: SVGProps<SVGSVGElement>) => React.JSX.Element> = {
  veranda: VerandaIcon,
  extension: ExtensionIcon,
  verriere: VerriereIcon,
};

export function ServiceIcon({ name, ...props }: { name: IconKey } & SVGProps<SVGSVGElement>) {
  const Icon = ICONS[name];
  return <Icon {...props} />;
}
