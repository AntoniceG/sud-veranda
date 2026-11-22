export interface Realisation {
  /** Nom de base des fichiers fabriqués par `npm run assets:photos` (public/img/photos/<slug>-<largeur>). */
  slug: string;
  /** Famille de réalisation, affichée en petites capitales dorées. */
  label: string;
  title: string;
  alt: string;
  /** Point de la photo conservé dans le cadre 4/3, ex. "45% 50%". */
  objectPosition?: string;
  /**
   * `true` : photo d'ambiance fournie pour la maquette, pas un chantier réel de l'entreprise.
   * Masquée sur le site publié dès que `demo` passe à `false` dans site.config.ts.
   */
  demo: boolean;
}

/**
 * Photos du carrousel de l'accueil. Les légendes décrivent l'image, jamais un lieu ni un client :
 * pour un vrai chantier, ajouter la photo (`npm run assets:photos`) puis une entrée avec `demo: false`.
 */
export const REALISATIONS: readonly Realisation[] = [
  {
    slug: "bastide-provencale",
    label: "Extension vitrée",
    title: "Extension vitrée sur bastide provençale",
    alt: "Extension vitrée aux montants blancs, accolée à une bastide en pierre dorée, ouverte sur un jardin fleuri",
    demo: true,
  },
  {
    slug: "veranda-collines",
    label: "Véranda",
    title: "Véranda face aux collines",
    alt: "Véranda à structure bronze et toit vitré donnant sur les collines de Provence",
    demo: true,
  },
  {
    slug: "maison-familiale",
    label: "Extension toit plat",
    title: "Extension contemporaine sur maison familiale",
    alt: "Grande baie coulissante anthracite sous un toit plat, prolongeant le séjour d'une maison familiale",
    demo: true,
  },
  {
    slug: "pergola-graphite",
    label: "Pergola bioclimatique",
    title: "Pergola graphite sur terrasse de jardin",
    alt: "Pergola bioclimatique graphite à lames orientables au-dessus d'un salon de jardin",
    demo: true,
  },
  {
    slug: "veranda-lumiere",
    label: "Véranda",
    title: "Véranda sous la lumière provençale",
    alt: "Angle vitré d'une véranda bronze sur façade en pierre, séjour baigné de lumière",
    demo: true,
  },
  {
    slug: "villa-cubique-bassin",
    label: "Extension vitrée",
    title: "Extension de villa face au bassin",
    alt: "Extension vitrée d'une villa contemporaine ouverte sur une terrasse et un bassin bleu",
    demo: true,
  },
  {
    slug: "veranda-luberon",
    label: "Véranda",
    title: "Véranda sauge dans un jardin provençal",
    alt: "Véranda aux profilés vert sauge, toit vitré incliné, au pied d'une façade en pierre",
    demo: true,
  },
  {
    slug: "pergola-villa-blanche",
    label: "Pergola bioclimatique",
    title: "Pergola beige près de la piscine",
    alt: "Pergola bioclimatique beige à lames, table dressée sur une terrasse en pierre, piscine à droite",
    objectPosition: "60% 50%",
    demo: true,
  },
  {
    slug: "villa-veranda-vitree",
    label: "Véranda",
    title: "Véranda toit vitré sur villa contemporaine",
    alt: "Véranda de plain-pied à toit vitré et grandes parois coulissantes, jardin au premier plan",
    demo: true,
  },
  {
    slug: "veranda-anthracite",
    label: "Véranda",
    title: "Séjour ouvert sur le jardin",
    alt: "Intérieur lumineux d'une véranda anthracite avec verrière zénithale et table en pierre",
    objectPosition: "55% 50%",
    demo: true,
  },
];
