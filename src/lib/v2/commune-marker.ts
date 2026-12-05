import { DEPARTEMENT_IMAGE, type City } from "@/lib/v2/departements";

/** Côté du point où s'écrit le nom de la commune trouvée par la recherche. */
export type MarkerSide = "right" | "left" | "top" | "bottom";

type Box = [left: number, top: number, right: number, bottom: number];

/*
 * Tailles estimées en pixels de l'image (1536 x 1024), pour la plus petite carte du grand écran : environ
 * 300 px de large sur un écran de 1024 px (1 px d'écran ≈ 5 px d'image). Elles n'ont pas besoin d'être
 * exactes : elles servent à comparer les quatre côtés possibles.
 */
const SCREEN = 5;
const CHIP_HEIGHT = 24 * SCREEN;
const CHIP_GAP = 10 * SCREEN;
/** Nom d'une ville sur la carte : 0,72 rem au moins (11,5 px d'écran). */
const LABEL_FONT = 11.5 * SCREEN;

const chipWidth = (name: string) => (name.length * 7 + 22) * SCREEN;

/** Boîte occupée par le nom d'une ville déjà écrite sur la carte (et son point). */
function labelBox(city: City): Box {
  const width = city.wrap ? 5.2 * LABEL_FONT : city.name.length * 0.56 * LABEL_FONT;
  const half = (city.wrap ? 2.2 : 1.1) * LABEL_FONT * 0.5;
  const start = 0.45 * LABEL_FONT;
  return city.side === "left"
    ? [city.x - start - width, city.y - half, city.x + 15, city.y + half]
    : [city.x - 15, city.y - half, city.x + start + width, city.y + half];
}

function chipBox(x: number, y: number, width: number, side: MarkerSide): Box {
  const half = CHIP_HEIGHT / 2;
  switch (side) {
    case "right":
      return [x + CHIP_GAP, y - half, x + CHIP_GAP + width, y + half];
    case "left":
      return [x - CHIP_GAP - width, y - half, x - CHIP_GAP, y + half];
    case "top":
      return [x - width / 2, y - CHIP_GAP - CHIP_HEIGHT, x + width / 2, y - CHIP_GAP];
    case "bottom":
      return [x - width / 2, y + CHIP_GAP, x + width / 2, y + CHIP_GAP + CHIP_HEIGHT];
  }
}

const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) *
  Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));

/**
 * Côté où écrire le nom de la commune trouvée : celui qui recouvre le moins les noms déjà écrits sur la
 * carte et qui sort le moins de l'image (la carte du Var est au bord de l'écran). À égalité : à droite,
 * comme les noms de la carte, puis à gauche, dessus, dessous.
 */
export function markerSide(
  point: { name: string; x: number; y: number },
  cities: readonly City[],
): MarkerSide {
  const width = chipWidth(point.name);
  const image: Box = [0, 0, DEPARTEMENT_IMAGE.width, DEPARTEMENT_IMAGE.height];
  const sides: MarkerSide[] = ["right", "left", "top", "bottom"];

  let best: MarkerSide = "right";
  let bestScore = Infinity;
  for (const side of sides) {
    const box = chipBox(point.x, point.y, width, side);
    const area = (box[2] - box[0]) * (box[3] - box[1]);
    const outside = area - overlap(box, image);
    const covered = cities.reduce((sum, city) => sum + overlap(box, labelBox(city)), 0);
    const score = covered + outside * 2;
    if (score < bestScore - 1) {
      best = side;
      bestScore = score;
    }
  }
  return best;
}
