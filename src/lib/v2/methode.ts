export interface MethodeStep {
  title: string;
  text: string;
  /** Photo de l'étape (fichiers fabriqués par `npm run assets:photos`) et texte alternatif. */
  photo: { slug: string; alt: string; objectPosition?: string };
}

/**
 * « Votre projet, de A à Z » : quatre étapes, du premier rendez-vous à la pose. Sur grand écran, la
 * photo de gauche change à chaque étape au défilement.
 */
export const METHODE: readonly MethodeStep[] = [
  {
    title: "On vient chez vous",
    text: "Un conseiller passe à la maison : orientation, ombre, raccord à la façade, usages de la future pièce. Il prend les mesures et vous conseille, gratuitement et sans engagement.",
    photo: {
      slug: "maison-familiale",
      alt: "Salon prolongé par de grandes parois coulissantes sous un toit plat",
      objectPosition: "45% 50%",
    },
  },
  {
    title: "On dessine et on chiffre",
    text: "Vous recevez un plan et un devis détaillé, gratuit. Si une déclaration préalable ou un permis est nécessaire, nous préparons le dossier et suivons son instruction en mairie.",
    photo: {
      slug: "veranda-anthracite",
      alt: "Cuisine ouverte et salle à manger sous une verrière zénithale",
      objectPosition: "55% 50%",
    },
  },
  {
    title: "On fabrique à vos cotes",
    text: "Votre véranda est fabriquée sur mesure dans l'atelier français le mieux adapté à votre maison. Pendant ce temps, vous gardez le même interlocuteur.",
    photo: {
      slug: "villa-veranda-vitree",
      alt: "Salon clair avec canapés et fauteuils derrière de grandes parois vitrées",
    },
  },
  {
    title: "On pose, vous profitez",
    text: "Notre équipe installe, finit et nettoie. Nous réceptionnons le chantier ensemble, avec la garantie décennale.",
    photo: {
      slug: "veranda-luberon",
      alt: "Salon feutré avec canapé, plantes et luminaires sous un toit vitré",
      objectPosition: "50% 50%",
    },
  },
];
