import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

/**
 * Plan du site (`/sitemap.xml`). Ne figure pas : la page de remerciement (jamais montrée dans
 * Google). Aucune date de modification : Google ignore les dates approximatives.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(path),
    priority,
  });

  return [page("/", 1), page("/devis", 0.8), page("/mentions-legales", 0.1)];
}
