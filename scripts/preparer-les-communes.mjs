/**
 * Fabrique src/lib/v2/communes.ts : les communes des trois départements de la zone d'intervention, pour
 * la recherche « Votre commune est-elle dans notre zone ? » de l'accueil (departement-maps.tsx).
 *
 * Source : API Découpage administratif (https://geo.api.gouv.fr), Licence Ouverte Etalab 2.0. Pour
 * chaque commune : nom, codes postaux, population (pour classer les suggestions) et position de la mairie.
 *
 * La position de la mairie (longitude, latitude) est convertie en pixels de la carte en relief du
 * département (1536 x 1024) par une transformation affine, calée au plus juste sur les six villes déjà
 * pointées sur la carte (src/lib/v2/departements.ts). Les cartes sont dessinées, pas relevées : l'écart
 * reste de quelques dizaines de pixels de l'image au plus (quelques pixels à l'écran).
 *
 * À relancer (`npm run assets:communes`) si une carte ou les points de ses villes changent.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const DEPARTEMENTS = path.resolve("src/lib/v2/departements.ts");
const OUTPUT = path.resolve("src/lib/v2/communes.ts");
const IMAGE = { width: 1536, height: 1024 };
const API = "https://geo.api.gouv.fr/departements";

/** Le site écrit l’apostrophe courbe, l’API officielle l’apostrophe droite. */
const apostrophe = (name) => name.replaceAll("'", "’");

/** Villes pointées sur la carte de chaque département : { code: [{ name, x, y }] }. */
async function mapCities() {
  const source = await readFile(DEPARTEMENTS, "utf8");
  const result = {};
  for (const block of source.split(/\n  \{\n/).slice(1)) {
    const code = block.match(/code: "(\d+)"/)?.[1];
    if (!code) continue;
    result[code] = [...block.matchAll(/\{ name: "([^"]+)", x: (\d+), y: (\d+)/g)].map((m) => ({
      name: m[1],
      x: Number(m[2]),
      y: Number(m[3]),
    }));
  }
  return result;
}

/** Moindres carrés pour a * lon + b * lat + c (équations normales, 3 inconnues). */
function fit(rows, values) {
  const m = [0, 1, 2].map(() => [0, 0, 0, 0]);
  rows.forEach((row, r) => {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) m[i][j] += row[i] * row[j];
      m[i][3] += row[i] * values[r];
    }
  });
  for (let i = 0; i < 3; i++) {
    let pivot = i;
    for (let k = i + 1; k < 3; k++) if (Math.abs(m[k][i]) > Math.abs(m[pivot][i])) pivot = k;
    [m[i], m[pivot]] = [m[pivot], m[i]];
    for (let k = 0; k < 3; k++) {
      if (k === i) continue;
      const factor = m[k][i] / m[i][i];
      for (let j = i; j < 4; j++) m[k][j] -= factor * m[i][j];
    }
  }
  return m.map((row, i) => row[3] / row[i]);
}

const cities = await mapCities();
const communes = [];
for (const [code, points] of Object.entries(cities)) {
  const response = await fetch(
    `${API}/${code}/communes?fields=nom,codesPostaux,mairie,centre,population&format=json`,
  );
  if (!response.ok) throw new Error(`API ${code} : ${response.status}`);
  const list = await response.json();
  const position = (commune) => (commune.mairie ?? commune.centre).coordinates;

  const anchors = points.map((point) => {
    const commune = list.find((entry) => apostrophe(entry.nom) === point.name);
    if (!commune) throw new Error(`${point.name} introuvable dans le ${code}`);
    const [lon, lat] = position(commune);
    return { ...point, row: [lon, lat, 1] };
  });
  const ax = fit(
    anchors.map((a) => a.row),
    anchors.map((a) => a.x),
  );
  const ay = fit(
    anchors.map((a) => a.row),
    anchors.map((a) => a.y),
  );
  const project = ([lon, lat]) => [
    ax[0] * lon + ax[1] * lat + ax[2],
    ay[0] * lon + ay[1] * lat + ay[2],
  ];
  const worst = Math.max(
    ...anchors.map((a) => {
      const [x, y] = project(a.row);
      return Math.hypot(x - a.x, y - a.y);
    }),
  );
  console.log(
    `${code} : ${list.length} communes, écart max aux villes pointées ${worst.toFixed(0)} px`,
  );

  for (const commune of list) {
    const [x, y] = project(position(commune));
    communes.push({
      name: apostrophe(commune.nom),
      dep: code,
      postalCodes: [...commune.codesPostaux].sort(),
      x: Math.round(Math.min(IMAGE.width, Math.max(0, x))),
      y: Math.round(Math.min(IMAGE.height, Math.max(0, y))),
      population: commune.population ?? 0,
    });
  }
}

communes.sort((a, b) => a.name.localeCompare(b.name, "fr"));
const lines = communes.map((c) => `  ${JSON.stringify(c)},`);
await writeFile(
  OUTPUT,
  `/**
 * Communes du Vaucluse, des Bouches-du-Rhône et du Var (${communes.length}), avec leur position sur la carte en
 * relief de leur département (pixels de l'image 1536 x 1024, voir departements.ts).
 *
 * FICHIER FABRIQUÉ par scripts/preparer-les-communes.mjs (npm run assets:communes) : ne pas modifier à
 * la main. Source : API Découpage administratif (geo.api.gouv.fr), Licence Ouverte Etalab 2.0.
 *
 * Chargé à la demande (import dynamique) par la recherche de commune de l'accueil.
 */
import type { Commune } from "@/lib/v2/commune-search";

export const COMMUNES: readonly Commune[] = [
${lines.join("\n")}
];
`,
);
console.log(`${communes.length} communes écrites dans ${path.relative(".", OUTPUT)}`);
