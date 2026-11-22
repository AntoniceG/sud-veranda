import type { CSSProperties } from "react";
import type { BrandColors } from "@/config/site.schema";

/**
 * Variables CSS de marque posées sur <html> à partir de site.config.ts.
 * globals.css les expose à Tailwind (`bg-ivory`, `text-terracotta`…).
 */
export function brandCssVars(colors: BrandColors): CSSProperties {
  return {
    "--ivory": colors.ivory,
    "--stone": colors.stone,
    "--olive": colors.olive,
    "--terracotta": colors.terracotta,
    "--sun": colors.sun,
  } as CSSProperties;
}
