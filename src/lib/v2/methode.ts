export interface MethodeStep {
  title: string;
  text: string;
}

/** « Votre projet, de A à Z » : les quatre étapes, du premier rendez-vous à la pose. */
export const METHODE: readonly MethodeStep[] = [
  {
    title: "Étude à domicile",
    text: "Nous venons chez vous : orientation, ombrages, raccord à la maison, envies. Nous mesurons et nous conseillons, sans engagement.",
  },
  {
    title: "Devis et démarches",
    text: "Un devis détaillé et gratuit. Déclaration préalable ou permis de construire : nous montons le dossier et suivons son instruction.",
  },
  {
    title: "Fabrication sur mesure",
    text: "Votre véranda est fabriquée à vos cotes dans l'atelier français le mieux adapté à votre architecture.",
  },
  {
    title: "Pose et finitions",
    text: "Une équipe, un chantier soigné et propre. Réception des travaux ensemble, garantie décennale à la clé.",
  },
];
