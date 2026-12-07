import avisGoogle from "./avis-google.json";

/**
 * Note et avis de la fiche Google de l'entreprise, relevés le 7 décembre 2026. La note, le nombre et
 * les avis ne se mettent pas à jour seuls : les actualiser à la main.
 */
export const GOOGLE_RATING = {
  score: 4.2,
  count: 77,
  url: "https://maps.google.com/?cid=16442205100882129349",
} as const;

export interface Avis {
  /** Prénom et initiale. */
  auteur: string;
  note: number;
  /** Mois de la visite indiqué sur Google, vide s'il n'y en a pas. */
  visite: string;
  /** Texte de l'auteur, sans retouche. */
  texte: string;
}

/**
 * Avis à 4 et 5 étoiles qui ont un texte, du plus récent au plus ancien. Ceux qui citent
 * « Vie & Véranda » sont écartés (vérifié par content.test.ts).
 */
export const AVIS: readonly Avis[] = avisGoogle;
