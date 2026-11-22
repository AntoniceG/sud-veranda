export type RealisationKind = "veranda-alu" | "veranda-bois" | "extension" | "verriere";
export type RealisationTone = "or" | "ciel" | "rose" | "olive";

export interface Realisation {
  id: string;
  title: string;
  place: string;
  kind: RealisationKind;
  tone: RealisationTone;
  /** Vraie photo (chemin sous /public, ex. /img/realisations/aix-veranda.jpg). Sans photo : illustration. */
  photo?: { src: string; alt: string };
}

/**
 * Bandeau de réalisations de l'accueil. Les entrées ci-dessous sont des ILLUSTRATIONS d'exemple
 * (maquette) : pour chaque chantier réel, ajouter `photo` ; l'illustration disparaît alors toute
 * seule. Les villes sont celles de la zone d'intervention, pas des chantiers réalisés.
 */
export const REALISATIONS: readonly Realisation[] = [
  {
    id: "r1",
    title: "Véranda aluminium, toit vitré",
    place: "Aix-en-Provence",
    kind: "veranda-alu",
    tone: "or",
  },
  {
    id: "r2",
    title: "Extension de séjour, toit plat",
    place: "Aubagne",
    kind: "extension",
    tone: "ciel",
  },
  {
    id: "r3",
    title: "Véranda bois, esprit bastide",
    place: "Salon-de-Provence",
    kind: "veranda-bois",
    tone: "rose",
  },
  { id: "r4", title: "Verrière d'atelier", place: "Marseille", kind: "verriere", tone: "or" },
  {
    id: "r5",
    title: "Véranda contemporaine",
    place: "La Ciotat",
    kind: "veranda-alu",
    tone: "ciel",
  },
  {
    id: "r6",
    title: "Extension cuisine ouverte",
    place: "Vitrolles",
    kind: "extension",
    tone: "olive",
  },
  { id: "r7", title: "Véranda sur terrasse", place: "Martigues", kind: "veranda-bois", tone: "or" },
  {
    id: "r8",
    title: "Baie coulissante aluminium",
    place: "Pertuis",
    kind: "verriere",
    tone: "rose",
  },
];
