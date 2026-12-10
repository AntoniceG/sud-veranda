/**
 * Zone d'intervention : les trois départements, chacun avec sa carte en relief (noir et blanc, une
 * touche de couleur : lavande, olivier, vigne) fournie par le client. Le point de chaque ville est
 * dessiné sur la carte : `x` et `y` le repèrent, en pixels de l'image d'origine (1536 x 1024). Ces
 * points servent aussi à design-v2/preparer-les-photos.mjs, qui efface les noms dessinés (de tailles
 * différentes d'une carte à l'autre) en gardant les points.
 *
 * Le site écrit le nom de chaque ville à côté de son point, à la même taille sur les trois cartes. Il
 * part du point vers la droite (`side: "left"` : vers la gauche). Sur mobile, c'est une étiquette sur
 * fond ivoire : `wrap` pour un nom long près du bord (sur deux lignes) ; `dy` (rem) la décale vers le
 * bas (négatif : vers le haut) pour l'écarter d'une voisine sur les petits écrans (430 px et moins).
 *
 * Quand une ville aura sa page, lui donner un `href` : son nom sous la carte devient un lien et son
 * point sur la carte devient cliquable.
 */
export interface City {
  name: string;
  x: number;
  y: number;
  side?: "left";
  wrap?: boolean;
  dy?: number;
  href?: string;
}

export interface Departement {
  code: string;
  name: string;
  /** Images fabriquées par `npm run assets:photos` (public/img/photos/<slug>-<largeur>), fond transparent. */
  slug: string;
  alt: string;
  cities: readonly City[];
}

export const DEPARTEMENT_IMAGE = { width: 1536, height: 1024 } as const;

/** D'ouest en est sur grand écran : le Vaucluse, les Bouches-du-Rhône (l'atelier), le Var. */
export const DEPARTEMENTS: readonly Departement[] = [
  {
    code: "84",
    name: "Vaucluse",
    slug: "departement-vaucluse-v4",
    alt: "Carte en relief du Vaucluse avec Orange, Carpentras, Avignon, L’Isle-sur-la-Sorgue, Cavaillon et Pertuis, et un brin de lavande",
    cities: [
      { name: "Avignon", x: 311, y: 530, dy: -0.25 },
      { name: "Orange", x: 370, y: 295 },
      { name: "Carpentras", x: 564, y: 420 },
      { name: "L’Isle-sur-la-Sorgue", x: 572, y: 590 },
      { name: "Cavaillon", x: 476, y: 690 },
      { name: "Pertuis", x: 843, y: 884 },
    ],
  },
  {
    code: "13",
    name: "Bouches-du-Rhône",
    slug: "departement-bouches-du-rhone-v4",
    alt: "Carte en relief des Bouches-du-Rhône avec Arles, Istres, Martigues, Aix-en-Provence, Marseille et Aubagne, l’étang de Berre et un rameau d’olivier",
    cities: [
      { name: "Marseille", x: 851, y: 829 },
      { name: "Aix-en-Provence", x: 931, y: 463 },
      { name: "Arles", x: 338, y: 408 },
      { name: "Martigues", x: 563, y: 717 },
      { name: "Aubagne", x: 1054, y: 740 },
      { name: "Istres", x: 556, y: 545 },
    ],
  },
  {
    code: "83",
    name: "Var",
    slug: "departement-var-v5",
    alt: "Carte en relief du Var avec Toulon, La Seyne-sur-Mer, Hyères, Draguignan, Fréjus et Saint-Raphaël, et un sarment de vigne avec sa grappe",
    cities: [
      { name: "Toulon", x: 396, y: 820, dy: -0.4 },
      { name: "La Seyne-sur-Mer", x: 374, y: 852, side: "left", wrap: true },
      { name: "Hyères", x: 606, y: 859, dy: 0.05 },
      { name: "Draguignan", x: 880, y: 348 },
      { name: "Fréjus", x: 1138, y: 464, side: "left" },
      { name: "Saint-Raphaël", x: 1166, y: 487, wrap: true },
    ],
  },
];
