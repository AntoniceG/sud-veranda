export interface Avis {
  author: string;
  place: string;
  project: string;
  text: string;
  /** `true` : avis d'exemple pour la maquette. Masqué dès que le site client est publié. */
  fictif: boolean;
}

/** Avis d'EXEMPLE (maquette). À remplacer par de vrais avis clients, avec leur accord. */
export const AVIS: readonly Avis[] = [
  {
    author: "Claire M.",
    place: "Aix-en-Provence",
    project: "Véranda aluminium",
    text: "Un seul interlocuteur du premier rendez-vous à la pose, et les démarches en mairie gérées à notre place. On profite de la véranda dès le printemps.",
    fictif: true,
  },
  {
    author: "Julien et Sophie R.",
    place: "Aubagne",
    project: "Extension de séjour",
    text: "Le raccord avec la maison est invisible. Des horaires tenus, un chantier propre, et une pièce qui a changé notre façon de vivre.",
    fictif: true,
  },
  {
    author: "Michel D.",
    place: "Salon-de-Provence",
    project: "Véranda bois",
    text: "Conseils honnêtes sur l'orientation et le vitrage : même en plein été, on y est bien. Je recommande sans hésiter.",
    fictif: true,
  },
];
