import { env } from "@/config/env";
import { siteConfig } from "@/config/site.config";

/**
 * Contenus d'exemple (réalisations illustrées, avis fictifs) : visibles tant que le site est une
 * maquette (`demo: true` dans site.config.ts) ou un aperçu privé. Dès que `demo` passe à `false`,
 * ils disparaissent du site réellement publié : jamais de faux avis ni de fausses photos en ligne.
 */
export const showPlaceholders = siteConfig.demo || !env.isPublicDeployment;
