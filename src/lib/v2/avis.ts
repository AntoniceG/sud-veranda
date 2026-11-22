/**
 * Note affichée dans la section avis de la MAQUETTE : valeur d'exemple (4,7), qui n'est pas la
 * note réelle de l'entreprise. La fiche Google existante a changé de mains : ses chiffres ne
 * décrivent plus l'entreprise actuelle. Cette note, comme les avis ci-dessous, disparaît du site
 * publié dès que `demo` passe à `false` : elle ne doit jamais être mise en ligne telle quelle.
 * Pour le site client : remplacer par la vraie note (ou le widget Google) et de vrais témoignages.
 */
export const GOOGLE_RATING = {
  score: 4.7,
  count: 77,
  demo: true,
} as const;

export interface AvisResume {
  /** Idée forte de l'avis, en titre. */
  theme: string;
  /** Avis d'exemple rédigé pour la maquette : sans nom ni marque. */
  text: string;
  project: string;
}

/**
 * Avis d'EXEMPLE pour la maquette (reformulés, sans nom de client). À remplacer par de vrais
 * témoignages, repris avec l'accord de leurs auteurs. Masqués sur le site publié dès que `demo`
 * passe à `false`.
 */
export const AVIS: readonly AvisResume[] = [
  {
    theme: "Une équipe sérieuse, une communication claire",
    text: "Une véranda installée juste avant l'arrivée du bébé, avec de vrais professionnels et des explications claires à chaque étape.",
    project: "Véranda",
  },
  {
    theme: "Un suivi du premier croquis à la réception",
    text: "Le même interlocuteur suit le projet de bout en bout : il se déplace pour faire le point et répond à toutes les questions.",
    project: "Véranda",
  },
  {
    theme: "Des démarches bien gérées",
    text: "Une véranda-cuisine appréciée pour la qualité des matériaux, de la conception et du suivi, malgré un démarrage retardé par la proximité d'un bâtiment classé.",
    project: "Véranda-cuisine",
  },
];
