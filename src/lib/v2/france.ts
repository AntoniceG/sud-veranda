/**
 * Géométrie de la carte de France du site (section « Nos ateliers »).
 * Contour simplifié de la métropole et de la Corse, projeté en équirectangulaire corrigé
 * (cos 46,5° sur la longitude). Suffisant pour situer Normandie, Haute-Savoie et la Provence.
 */

type LonLat = readonly [lon: number, lat: number];

const FRANCE: readonly LonLat[] = [
  [2.55, 51.09],
  [1.85, 50.95],
  [1.58, 50.72],
  [1.55, 50.25],
  [1.1, 49.95],
  [0.5, 49.75],
  [0.1, 49.5],
  [-0.2, 49.3],
  [-1.1, 49.38],
  [-1.25, 49.55],
  [-1.6, 49.68],
  [-1.95, 49.72],
  [-1.85, 49.35],
  [-1.6, 48.85],
  [-1.5, 48.65],
  [-2.0, 48.65],
  [-2.7, 48.55],
  [-3.45, 48.8],
  [-3.6, 48.7],
  [-4.4, 48.7],
  [-4.75, 48.45],
  [-4.5, 48.3],
  [-4.72, 48.03],
  [-4.3, 47.85],
  [-3.4, 47.72],
  [-2.9, 47.5],
  [-2.5, 47.3],
  [-2.2, 47.25],
  [-2.15, 47.05],
  [-1.95, 46.85],
  [-1.8, 46.5],
  [-1.4, 46.25],
  [-1.15, 46.15],
  [-1.2, 45.95],
  [-1.15, 45.55],
  [-1.2, 45.0],
  [-1.25, 44.65],
  [-1.4, 44.0],
  [-1.55, 43.5],
  [-1.78, 43.37],
  [-1.5, 43.1],
  [-0.7, 42.9],
  [0.0, 42.75],
  [0.7, 42.8],
  [1.45, 42.6],
  [1.75, 42.5],
  [2.2, 42.42],
  [3.05, 42.45],
  [3.17, 42.43],
  [3.05, 42.7],
  [3.05, 42.9],
  [3.1, 43.15],
  [3.45, 43.28],
  [3.7, 43.4],
  [4.2, 43.55],
  [4.6, 43.4],
  [5.0, 43.38],
  [5.35, 43.3],
  [5.5, 43.2],
  [5.9, 43.1],
  [6.4, 43.1],
  [6.65, 43.25],
  [6.75, 43.4],
  [7.0, 43.55],
  [7.27, 43.7],
  [7.5, 43.78],
  [7.6, 44.1],
  [7.05, 44.15],
  [6.9, 44.45],
  [6.95, 44.85],
  [7.05, 45.05],
  [6.75, 45.1],
  [7.15, 45.35],
  [7.0, 45.6],
  [6.85, 45.8],
  [6.82, 46.3],
  [6.1, 46.25],
  [6.05, 46.5],
  [6.45, 46.45],
  [6.9, 47.0],
  [7.0, 47.35],
  [7.55, 47.58],
  [7.6, 48.0],
  [7.75, 48.6],
  [8.2, 48.97],
  [7.9, 49.05],
  [7.05, 49.15],
  [6.4, 49.45],
  [5.85, 49.5],
  [5.45, 49.55],
  [5.0, 49.8],
  [4.85, 50.1],
  [4.2, 49.95],
  [3.6, 50.37],
  [3.1, 50.78],
  [2.6, 51.0],
];

const CORSICA: readonly LonLat[] = [
  [9.35, 43.0],
  [9.45, 42.7],
  [9.55, 42.1],
  [9.4, 41.55],
  [9.15, 41.4],
  [8.7, 41.65],
  [8.55, 42.1],
  [8.6, 42.35],
  [8.8, 42.6],
  [9.2, 42.95],
];

export const MAP_VIEWBOX = { width: 640, height: 640 } as const;

const PAD = 34;
const SCALE = 54;
const LON0 = -5.1;
const LAT0 = 51.1;
const COS = Math.cos((46.5 * Math.PI) / 180);

export function project(lon: number, lat: number): { x: number; y: number } {
  return { x: PAD + (lon - LON0) * COS * SCALE, y: PAD + (LAT0 - lat) * SCALE };
}

function toPath(points: readonly LonLat[]): string {
  return (
    points
      .map(([lon, lat], index) => {
        const { x, y } = project(lon, lat);
        return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ") + " Z"
  );
}

export const FRANCE_PATH = toPath(FRANCE);
export const CORSICA_PATH = toPath(CORSICA);

/** Massifs : zones d'ombre douce qui donnent du relief à la carte. */
export const RELIEF_SPOTS = [
  { name: "Alpes", lon: 6.9, lat: 45.2, rx: 46, ry: 70 },
  { name: "Pyrénées", lon: 0.6, lat: 42.75, rx: 80, ry: 22 },
  { name: "Massif central", lon: 2.9, lat: 45.3, rx: 62, ry: 56 },
  { name: "Jura et Vosges", lon: 6.7, lat: 47.6, rx: 38, ry: 70 },
  { name: "Armoricain", lon: -2.8, lat: 48.1, rx: 56, ry: 22 },
] as const;
