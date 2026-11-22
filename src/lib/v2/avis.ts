/**
 * Note affichée sur la fiche Google Maps de l'entreprise (relevée le 22 novembre 2026). À mettre à
 * jour avant le lancement : ces chiffres bougent. Google précise que les avis ne sont pas vérifiés.
 */
export const GOOGLE_RATING = {
  score: 4.2,
  count: 77,
  url: "https://www.google.com/maps/place/Sud+V%C3%A9randa/@43.4172169,5.3666249,17z",
} as const;

export interface AvisResume {
  /** Idée forte de l'avis, en titre. */
  theme: string;
  /** Résumé rédigé à partir d'un avis publié sur Google (pas une citation) : sans nom ni marque. */
  text: string;
  project: string;
}

/**
 * Résumés de bons avis publiés sur la fiche Google de l'entreprise, reformulés (jamais cités mot
 * pour mot) et sans nom de client. Pour le site client : remplacer par de vrais témoignages, repris
 * avec l'accord de leurs auteurs, ou par le widget Google. Masqués sur le site publié dès que `demo`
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
