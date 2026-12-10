/** Pièces proposées en filtre du carrousel : on présente les réalisations par usage de la pièce. */
export const ROOMS = [
  { id: "salon", label: "Salon" },
  { id: "repas", label: "Cuisine et salle à manger" },
  { id: "ete", label: "Salon d’été" },
] as const;

export type RoomId = (typeof ROOMS)[number]["id"];

export interface Realisation {
  /** Nom de base des fichiers fabriqués par `npm run assets:photos` (public/img/photos/<slug>-<largeur>). */
  slug: string;
  /** Famille d'ouvrage, en petites capitales dorées. */
  label: string;
  /** Contexte de la pièce : à quoi elle sert, jamais l'environnement ni le lieu. */
  title: string;
  /** Usage de la pièce, pour le filtre. */
  room: RoomId;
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
 * Photos du carrousel de l'accueil. Les légendes décrivent la pièce et son usage, jamais un lieu
 * ni un client : pour un vrai chantier, ajouter la photo (`npm run assets:photos`) puis une entrée
 * avec `demo: false`.
 */
export const REALISATIONS: readonly Realisation[] = [
  {
    slug: "bastide-provencale",
    label: "Extension vitrée",
    title: "Une salle à manger pour les grandes tablées",
    room: "repas",
    alt: "Salle à manger lumineuse sous une verrière, table dressée pour huit avec suspensions en lin",
    demo: true,
  },
  {
    slug: "veranda-collines",
    label: "Véranda",
    title: "Salle à manger et salon réunis",
    room: "repas",
    alt: "Pièce de vie ouverte : table en bois, chaises tressées et coin salon sous un toit vitré",
    demo: true,
  },
  {
    slug: "maison-familiale",
    label: "Extension toit plat",
    title: "Salon prolongé, avec coin lecture",
    room: "salon",
    alt: "Salon aux grandes parois coulissantes, canapé clair et bibliothèque murale",
    demo: true,
  },
  {
    slug: "pergola-graphite",
    label: "Pergola bioclimatique",
    title: "Salon d’été à l’ombre des lames",
    room: "ete",
    alt: "Salon d’extérieur sous une pergola à lames orientables : canapé d’angle, fauteuils, table basse",
    demo: true,
  },
  {
    slug: "veranda-lumiere",
    label: "Véranda",
    title: "Un salon baigné de lumière, au quotidien",
    room: "salon",
    alt: "Salon sous charpente en bois : canapé blanc, table basse, grandes parois vitrées coulissantes",
    demo: true,
  },
  {
    slug: "villa-cubique-bassin",
    label: "Extension vitrée",
    title: "Séjour ouvert avec coin repas",
    room: "repas",
    alt: "Séjour décloisonné avec table à manger et salon, parois vitrées de toute la hauteur",
    demo: true,
  },
  {
    slug: "veranda-luberon",
    label: "Véranda",
    title: "Un salon cosy aux grandes parois vitrées",
    room: "salon",
    alt: "Salon feutré avec canapé, table basse en bois, plantes et luminaires, sous un toit vitré",
    demo: true,
  },
  {
    slug: "pergola-villa-blanche",
    label: "Pergola bioclimatique",
    title: "Une table d’été pour recevoir",
    room: "ete",
    alt: "Grande table dressée sous une pergola à lames, chaises vert sauge et bouquet de fleurs",
    objectPosition: "60% 50%",
    demo: true,
  },
  {
    slug: "villa-veranda-vitree",
    label: "Véranda",
    title: "Salon de plain-pied, canapés et fauteuils",
    room: "salon",
    alt: "Salon clair avec canapés, fauteuils et lampadaire derrière de grandes parois vitrées",
    demo: true,
  },
  {
    slug: "veranda-anthracite",
    label: "Véranda",
    title: "Cuisine ouverte et table en pierre",
    room: "repas",
    alt: "Cuisine ouverte sur une salle à manger : grande table en pierre, chaises cuivrées, verrière zénithale",
    objectPosition: "55% 50%",
    demo: true,
  },
];
