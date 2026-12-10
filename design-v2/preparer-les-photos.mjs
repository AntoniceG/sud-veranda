/**
 * Prépare les photos du site à partir des originaux (design-v2/photos-source/*.png, non versionnés).
 *
 * Pour chaque photo : AVIF et WebP en plusieurs largeurs dans public/img/photos/<nom>-<largeur>.*
 * Le navigateur choisit le bon fichier avec <picture> (components/v2/photo-image.tsx) : le serveur
 * ne recalcule jamais rien. Largeurs jamais supérieures à l'original (pas d'agrandissement).
 *
 * Usage : npm run assets:photos   (arrêter `npm run dev` avant, sous Windows : verrouillage de fichiers)
 * Si une photo est remplacée sous le même nom, changer le nom du fichier (cache navigateur).
 */
import { mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(root, "design-v2/photos-source");
const OUT = path.join(root, "public/img/photos");

// Le hero est servi jusqu'à pleine largeur ; les autres photos s'affichent en tuiles (480, 960) et en
// plein écran dans la visionneuse (1280). La carte a ses propres largeurs.
// Visuels remplacés, gardés dans les originaux pour mémoire : jamais régénérés. « badge-25-ans.png » est le
// badge « 50 ans » du client dont le nombre a été retouché ; « carte-france.png » est sa carte dont les
// noms des fabricants ont été remplacés par leur région.
const RETIRED = new Set(["badge-50-ans", "carte-france-avec-noms"]);

const WIDTHS = {
  hero: [828, 1200, 1672],
  "carte-france": [700, 1050, 1402],
  "engagements-ligne": [2000],
  "departement-vaucluse": [640, 960, 1280],
  "departement-var": [640, 960, 1280],
  "departement-bouches-du-rhone": [640, 960, 1280],
  "badge-25-ans": [320, 640, 1140],
  // Grandes images des pages de savoir-faire (fondus et volets) : jusqu'à la taille de l'original.
  "veranda-collines": [480, 960, 1280, 1672],
  "collines-printemps": [480, 960, 1280, 1672],
  "collines-automne": [480, 960, 1280, 1672],
  "collines-hiver": [480, 960, 1280, 1672],
  "pergola-graphite": [480, 960, 1280, 1672],
  "pergola-fermee": [480, 960, 1280, 1672],
  "pergola-averse": [480, 960, 1280, 1672],
  "bois-terrasse": [480, 960, 1280, 1672],
  "bois-charpente": [480, 960, 1280, 1672],
  "bois-fini": [480, 960, 1280, 1672],
  "bois-isolation": [480, 960, 1280, 1672],
  "bois-baies": [480, 960, 1280, 1672],
  "pergola-screens": [480, 960, 1280, 1672],
  carport: [480, 960, 1280, 1672],
};

// Retouche de couleur : les images bois sont plus vives et plus claires que le reste du site.
const GRADE = {
  "bois-terrasse": { saturation: 0.82, brightness: 0.95 },
  "bois-charpente": { saturation: 0.82, brightness: 0.95 },
  "bois-fini": { saturation: 0.86, brightness: 0.95 },
  "bois-isolation": { saturation: 0.84, brightness: 0.95 },
  "bois-baies": { saturation: 0.86, brightness: 0.95 },
};

// La carte contient du texte et des contours fins : on la compresse beaucoup moins que les photos.
const QUALITY = {
  "carte-france": { avif: 82, webp: 96 },
  "engagements-ligne": { avif: 90, webp: 96 },
  "departement-vaucluse": { avif: 78, webp: 90 },
  "departement-var": { avif: 78, webp: 90 },
  "departement-bouches-du-rhone": { avif: 78, webp: 90 },
  "badge-25-ans": { avif: 70, webp: 88 },
};
const DEFAULT_QUALITY = { avif: 58, webp: 80 };
const DEFAULT_WIDTHS = [480, 960, 1280];

// Images dont le fond uni devient transparent (la carte se pose sur n'importe quelle section).
const TRANSPARENT_BACKGROUND = new Set([
  "carte-france",
  "engagements-ligne",
  "departement-vaucluse",
  "departement-var",
  "departement-bouches-du-rhone",
]);

/**
 * Dessins en aplats de couleur sur fond blanc, posés sur une photo (badge « 25 ans d'expérience ») : tout le
 * blanc disparaît, y compris dans la carte de France et dans les lettres, et les bords sont recalculés à
 * partir de la couleur pleine voisine (pas de liseré blanc sur une photo sombre). Voir `keySolidDrawing`.
 */
const SOLID_DRAWINGS = new Set(["badge-25-ans"]);

/**
 * Version claire d'un dessin détouré, pour la poser sur une photo : le texte terracotta devient ivoire
 * (celui du logo sombre), la carte bleu-blanc-rouge et le trait jaune ne changent pas. Mêmes largeurs et
 * même qualité que l'original. Le terracotta se reconnaît à sa teinte (entre 10° et 34°) : le rouge de la
 * carte est sous 5°, le jaune du trait vers 42°.
 */
const LIGHT_VARIANTS = {
  "badge-25-ans": { output: "badge-25-ans-clair", ink: [0xf6, 0xf0, 0xe7] },
};

/**
 * Dessins dont la carte de France garde son liseré blanc entre le trait bleu et le trait rouge (voir
 * `fillOutlineGap`), comme sur le dessin d'origine : l'original du badge et sa version claire (sur la
 * photo du hero, le liseré reste blanc au lieu de laisser voir la photo).
 */
const OUTLINE_GAP = new Set(["badge-25-ans"]);

/**
 * Images refaites sous un nouveau nom. Le navigateur garde les images une semaine (next.config.ts) : refaite
 * sous le même nom, une image resterait l'ancienne chez qui l'a déjà vue. Le fichier écrit devient
 * <nom>-v<révision>-<largeur>.* : à chaque nouvelle version, augmenter la révision, changer le nom dans le
 * site et supprimer les anciens fichiers.
 */
const REVISIONS = {
  "carte-france": 2,
  "departement-vaucluse": 4,
  "departement-var": 5,
  "departement-bouches-du-rhone": 4,
  "engagements-ligne": 2,
  "bois-terrasse": 2,
};
const served = (output) => (REVISIONS[output] ? `${output}-v${REVISIONS[output]}` : output);

// Dessins au trait sans aplat blanc à préserver : le fond devient transparent aussi à l'intérieur des formes.
const CLEAR_INTERIORS = new Set(["engagements-ligne"]);

/**
 * Cartes des départements : les trois dessins n'ont pas le même gris ni le même relief. Le Vaucluse et le
 * Var sont calés sur les Bouches-du-Rhône (la référence) : même répartition des gris (clairs, foncés) et
 * même teinte de gris. Seul le gris du relief change : les villes, l'eau et les symboles, colorés, ne
 * bougent pas. Les symboles (lavande, olivier, vigne : cadres ci-dessous, en pixels de l'original 1536 x
 * 1024) sont ensuite ravivés : couleurs plus saturées, un peu plus contrastées. `vivid` : force du
 * ravivage (la lavande et l'olivier, plus ternes que la vigne, sont poussés davantage, feuillage compris).
 */
const RELIEF_REFERENCE = "departement-bouches-du-rhone";
/**
 * Relief trop détaillé par rapport à la référence (le Vaucluse : environ 30 % de détail fin en plus) : il
 * est adouci avant d'être calé (voir `softenRelief`). `sigma` : rayon du flou (px de l'original),
 * `amount` : part du flou mélangée au relief.
 */
const RELIEF_SOFTEN = { "departement-vaucluse": { sigma: 2.4, amount: 0.55 } };
const RELIEF_MATCH = new Set(["departement-vaucluse", "departement-var"]);
/**
 * `anchor` : coin du symbole une fois à la taille commune (voir SYMBOL_SIZE) : bas gauche pour la lavande et
 * l'olivier, posés sous la carte, presque contre son bord ; bas droit pour la vigne, posée de même contre la
 * côte du Var, à droite du nom d'Hyères. Les trois symboles ont le bas sur la même ligne (y = 966) :
 * côte à côte, les cartes les montrent alignés.
 */
const SYMBOL_BOXES = {
  "departement-vaucluse": {
    left: 60,
    top: 720,
    width: 340,
    height: 260,
    vivid: 1.7,
    anchor: [88, 966, "left"],
  },
  "departement-bouches-du-rhone": {
    left: 60,
    top: 770,
    width: 300,
    height: 210,
    vivid: 1.7,
    anchor: [88, 966, "left"],
  },
  "departement-var": {
    left: 1060,
    top: 600,
    width: 440,
    height: 380,
    vivid: 0.85,
    anchor: [1191, 966, "right"],
  },
};

/**
 * Taille commune des trois symboles : diagonale de leur cadre (partie opaque), en px de l'original. Les
 * dessins étaient de tailles très différentes (lavande 350, olivier 300, vigne 480).
 */
const SYMBOL_SIZE = 330;

/**
 * Feuilles retirées d'un symbole (polygones en px de l'original, feuille et ombre portée) : la vigne en
 * avait six, elle en garde trois (en haut, à gauche et à droite de la grappe), comme les brins de lavande
 * et d'olivier, plus sobres. Retirées : la petite feuille au bout du sarment (la vrille reste) et les deux
 * petites feuilles sous la grappe.
 */
const PRUNE = {
  "departement-var": [
    [
      [1368, 650],
      [1454, 650],
      [1454, 752],
      [1398, 752],
      [1392, 722],
      [1391, 700],
      [1386, 696],
      [1370, 694],
      [1366, 672],
    ],
    [
      [1120, 818],
      [1148, 813],
      [1178, 812],
      [1196, 816],
      [1196, 904],
      [1150, 908],
      [1118, 900],
    ],
    [
      [1256, 884],
      [1294, 834],
      [1312, 856],
      [1336, 860],
      [1364, 872],
      [1364, 952],
      [1262, 952],
    ],
  ],
};

/**
 * Noms des villes dessinés sur les cartes : de tailles différentes d'une carte à l'autre (et petits sur
 * grand écran). Ils sont effacés (voir `eraseDrawnNames`) : le site les écrit en texte, à la même taille
 * sur les trois cartes (departement-maps.tsx).
 */
const ERASE_NAMES = new Set([
  "departement-vaucluse",
  "departement-var",
  "departement-bouches-du-rhone",
]);

/**
 * Le fil des engagements contient un soleil derrière le « 0 » de « 10 ». Pour l'animer, on le sépare :
 *   - la ligne (engagements-ligne-*) n'a plus de soleil : les pixels du fil qui le recouvraient sont
 *     recalculés par rapport à la couleur du soleil (« couleur vers alpha »), et l'intérieur de l'anneau du
 *     « 0 » est rempli d'ivoire opaque pour continuer à cacher le soleil, comme sur le dessin d'origine ;
 *   - le soleil (engagements-soleil.*) est un disque seul, dont la couleur sous le fil est reconstituée à
 *     partir des pixels voisins.
 * Repères relevés sur le dessin d'origine (2000 x 230) : disque ajusté sur le contour du soleil.
 */
/**
 * Le fil des engagements est coupé en quatre morceaux (un par pictogramme) pour pouvoir écarter les
 * pictogrammes sur les grands écrans. Aux trois coupes, relevées là où le fil est seul, droit et d'épaisseur
 * régulière, une colonne d'un pixel est exportée (2 px de large, identique) : étirée à l'horizontale, elle
 * prolonge le fil sans raccord visible (engagements-liaison-1, -2, -3). Colonnes en pixels de l'original.
 */
const LIAISONS = { "engagements-ligne": [611, 942, 1320] };

/**
 * Dessins trop petits pour les écrans haute densité (téléphones, portables) : le fil des engagements fait
 * 2000 px de large pour un trait de 5 px, que le navigateur agrandissait (flou). Une version deux fois plus
 * fine est fabriquée (<nom>-<2 x largeur>.*, <soleil>-2x.*, liaisons -2x) : agrandissement soigné (Lanczos), puis le
 * bord du trait est raffermi (seulement là où il est opaque : l'ombre douce et le fond ne bougent pas).
 * Le site la sert aux écrans haute densité (image-set, 2x).
 */
const HIGH_DENSITY = new Set(["engagements-ligne"]);

const SUN_SEPARATION = {
  "engagements-ligne": {
    sun: { cx: 430, cy: 100, r: 77.8, half: 80 }, // `half` : demi-côté de l'image du soleil
    ring: { cx: 412, cy: 139.5 }, // un point au milieu de l'anneau du « 0 »
    output: "engagements-soleil",
  },
};

/**
 * Retire le fond uni qui entoure un dessin, sans toucher à l'intérieur (la neige blanche d'une carte
 * ne devient pas transparente) :
 *   1. on repère le fond : les pixels proches de la couleur du fond, reliés au bord de l'image ;
 *   2. sur une bande de quelques pixels autour de ce fond (contours, textes, halos), on applique
 *      « couleur vers alpha » : l'opacité minimale qui retrouve la couleur du pixel sur le fond,
 *      d'où la couleur d'origine. L'anti-crénelage est conservé ;
 *   3. plus loin du fond, les pixels restent intacts.
 */
async function removeUniformBackground(input, { interiors = false } = {}) {
  const { data, info } = await input
    .clone()
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const total = width * height;

  // Couleur du fond : moyenne des quatre coins.
  const bg = [0, 0, 0];
  const corners = [
    [0, 0],
    [width - 12, 0],
    [0, height - 12],
    [width - 12, height - 12],
  ];
  for (const [cx, cy] of corners) {
    for (let y = cy; y < cy + 12; y++) {
      for (let x = cx; x < cx + 12; x++) {
        for (let c = 0; c < 3; c++) bg[c] += data[(y * width + x) * 3 + c] / (corners.length * 144);
      }
    }
  }

  const TOLERANCE = 9; // bruit de grain du papier
  const isBackground = (p) =>
    Math.max(
      Math.abs(data[p * 3] - bg[0]),
      Math.abs(data[p * 3 + 1] - bg[1]),
      Math.abs(data[p * 3 + 2] - bg[2]),
    ) <= TOLERANCE;

  // 1. Fond relié au bord (remplissage par pile) ; ou tout le fond, y compris dans les formes.
  const outside = new Uint8Array(total);
  const stack = [];
  if (interiors) {
    for (let p = 0; p < total; p++) if (isBackground(p)) outside[p] = 1;
  }
  const push = (p) => {
    if (!outside[p] && isBackground(p)) {
      outside[p] = 1;
      stack.push(p);
    }
  };
  for (let x = 0; x < width; x++) {
    push(x);
    push((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    push(y * width);
    push(y * width + width - 1);
  }
  while (stack.length > 0) {
    const p = stack.pop();
    const x = p % width;
    if (x > 0) push(p - 1);
    if (x < width - 1) push(p + 1);
    if (p >= width) push(p - width);
    if (p < total - width) push(p + width);
  }

  // 2. Bande autour du fond (4 px) : dilatation en deux passes séparables.
  const BAND = 4;
  const nearX = new Uint8Array(total);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let hit = 0;
      for (let d = -BAND; d <= BAND && !hit; d++) {
        const xx = x + d;
        if (xx >= 0 && xx < width && outside[y * width + xx]) hit = 1;
      }
      nearX[y * width + x] = hit;
    }
  }
  const band = new Uint8Array(total);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let hit = 0;
      for (let d = -BAND; d <= BAND && !hit; d++) {
        const yy = y + d;
        if (yy >= 0 && yy < height && nearX[yy * width + x]) hit = 1;
      }
      band[y * width + x] = hit;
    }
  }

  const out = Buffer.alloc(total * 4);
  for (let p = 0; p < total; p++) {
    const o = p * 4;
    if (outside[p]) continue; // transparent
    if (!band[p]) {
      out[o] = data[p * 3];
      out[o + 1] = data[p * 3 + 1];
      out[o + 2] = data[p * 3 + 2];
      out[o + 3] = 255;
      continue;
    }
    // 3. Couleur vers alpha.
    let alpha = 0;
    for (let c = 0; c < 3; c++) {
      const v = data[p * 3 + c];
      const channel = v > bg[c] ? (v - bg[c]) / (255 - bg[c]) : (bg[c] - v) / bg[c];
      alpha = Math.max(alpha, channel);
    }
    alpha = Math.min(1, alpha);
    if (alpha < 0.02) continue;
    for (let c = 0; c < 3; c++) {
      const value = bg[c] + (data[p * 3 + c] - bg[c]) / alpha;
      out[o + c] = Math.max(0, Math.min(255, Math.round(value)));
    }
    out[o + 3] = Math.round(alpha * 255);
  }
  return { rgba: out, rgb: data, width, height, bg };
}

/**
 * Détoure un dessin en aplats de couleur sur fond blanc uni :
 *   - les pixels nettement colorés (écart au fond >= SOLID) restent opaques, couleur d'origine ;
 *   - les pixels proches du fond (écart <= TOLERANCE) deviennent transparents, partout ;
 *   - entre les deux (bords anti-crénelés), on prend la couleur pleine la plus proche (à 3 px au plus) :
 *     le pixel est un mélange de cette couleur et du fond, et la part de couleur donne l'opacité. Sans
 *     couleur pleine voisine (trait très fin), « couleur vers alpha » comme pour les autres images.
 */
async function keySolidDrawing(input) {
  const { data, info } = await input
    .clone()
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const total = width * height;
  const bg = [0, 0, 0];
  for (const [cx, cy] of [
    [0, 0],
    [width - 8, 0],
    [0, height - 8],
    [width - 8, height - 8],
  ]) {
    for (let y = cy; y < cy + 8; y++) {
      for (let x = cx; x < cx + 8; x++) {
        for (let c = 0; c < 3; c++) bg[c] += data[(y * width + x) * 3 + c] / 256;
      }
    }
  }
  const TOLERANCE = 9;
  const SOLID = 150;
  const RADIUS = 3;
  const gap = (p) =>
    Math.max(
      Math.abs(data[p * 3] - bg[0]),
      Math.abs(data[p * 3 + 1] - bg[1]),
      Math.abs(data[p * 3 + 2] - bg[2]),
    );

  const out = Buffer.alloc(total * 4);
  for (let p = 0; p < total; p++) {
    const g = gap(p);
    const o = p * 4;
    if (g <= TOLERANCE) continue;
    if (g >= SOLID) {
      for (let c = 0; c < 3; c++) out[o + c] = data[p * 3 + c];
      out[o + 3] = 255;
      continue;
    }
    const x = p % width;
    const y = (p - x) / width;
    let best = -1;
    let bestDistance = Infinity;
    for (let dy = -RADIUS; dy <= RADIUS; dy++) {
      for (let dx = -RADIUS; dx <= RADIUS; dx++) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
        const q = yy * width + xx;
        const distance = dx * dx + dy * dy;
        if (distance < bestDistance && gap(q) >= SOLID) {
          best = q;
          bestDistance = distance;
        }
      }
    }
    if (best >= 0) {
      // Part de la couleur pleine : projection de (pixel - fond) sur (couleur - fond).
      let dot = 0;
      let norm = 0;
      for (let c = 0; c < 3; c++) {
        const f = data[best * 3 + c] - bg[c];
        dot += (data[p * 3 + c] - bg[c]) * f;
        norm += f * f;
      }
      const alpha = Math.max(0, Math.min(1, dot / norm));
      for (let c = 0; c < 3; c++) out[o + c] = data[best * 3 + c];
      out[o + 3] = Math.round(alpha * 255);
      continue;
    }
    let alpha = 0;
    for (let c = 0; c < 3; c++) {
      const v = data[p * 3 + c];
      alpha = Math.max(alpha, v > bg[c] ? (v - bg[c]) / (255 - bg[c]) : (bg[c] - v) / bg[c]);
    }
    alpha = Math.min(1, alpha);
    for (let c = 0; c < 3; c++) {
      const value = bg[c] + (data[p * 3 + c] - bg[c]) / alpha;
      out[o + c] = Math.max(0, Math.min(255, Math.round(value)));
    }
    out[o + 3] = Math.round(alpha * 255);
  }
  return { rgba: out, rgb: data, width, height };
}

/**
 * Carte de France du badge : le liseré blanc entre le trait bleu (dehors) et le trait rouge (dedans) redevient
 * opaque et blanc, comme sur le dessin d'origine (sinon, on verrait le fond entre les deux traits).
 * Deux remplissages : depuis les bords de l'image, arrêté par le bleu (l'extérieur) ; depuis le centre
 * de la carte, arrêté par le rouge (l'intérieur). Ce qui reste (bleu, liseré, rouge) reprend les pixels
 * d'origine, opaques ; l'extérieur et l'intérieur restent transparents. Les bords anti-crénelés côté
 * extérieur et côté intérieur (à 2 px au plus) gardent leur détourage : pas de halo clair autour des traits.
 */
function fillOutlineGap({ rgba, rgb, width, height }) {
  const total = width * height;
  // Traits avec leurs bords (arrêtent les remplissages) ; cœur du rouge (pour trouver le centre).
  const isBlue = (p) => rgb[p * 3 + 2] > 150 && rgb[p * 3 + 2] - rgb[p * 3] > 40;
  const isRed = (p) =>
    rgb[p * 3] > 150 && rgb[p * 3] - rgb[p * 3 + 1] > 50 && rgb[p * 3] - rgb[p * 3 + 2] > 50;
  const isRedCore = (p) =>
    rgb[p * 3] > 180 && rgb[p * 3] - rgb[p * 3 + 1] > 120 && rgb[p * 3] - rgb[p * 3 + 2] > 120;

  const flood = (seeds, blocked) => {
    const seen = new Uint8Array(total);
    const stack = [];
    const push = (p) => {
      if (!seen[p] && !blocked(p)) {
        seen[p] = 1;
        stack.push(p);
      }
    };
    seeds.forEach(push);
    while (stack.length > 0) {
      const p = stack.pop();
      const x = p % width;
      if (x > 0) push(p - 1);
      if (x < width - 1) push(p + 1);
      if (p >= width) push(p - width);
      if (p < total - width) push(p + width);
    }
    return seen;
  };

  const border = [];
  for (let x = 0; x < width; x++) border.push(x, (height - 1) * width + x);
  for (let y = 0; y < height; y++) border.push(y * width, y * width + width - 1);
  const outside = flood(border, isBlue);

  // Centre de la carte : barycentre du trait rouge.
  let sx = 0;
  let sy = 0;
  let n = 0;
  for (let p = 0; p < total; p++) {
    if (!isRedCore(p)) continue;
    sx += p % width;
    sy += Math.floor(p / width);
    n++;
  }
  const center = Math.round(sy / n) * width + Math.round(sx / n);
  const inside = flood([center], isRed);

  // Bande de 2 px autour de l'extérieur et de l'intérieur : bords des traits, détourage conservé.
  const EDGE = 2;
  const edge = new Uint8Array(total);
  for (let p = 0; p < total; p++) {
    if (!outside[p] && !inside[p]) continue;
    const x = p % width;
    const y = (p - x) / width;
    for (let dy = -EDGE; dy <= EDGE; dy++) {
      for (let dx = -EDGE; dx <= EDGE; dx++) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < width && yy < height) edge[yy * width + xx] = 1;
      }
    }
  }

  const out = Buffer.from(rgba);
  let filled = 0;
  for (let p = 0; p < total; p++) {
    if (outside[p] || inside[p] || edge[p]) continue;
    out[p * 4] = rgb[p * 3];
    out[p * 4 + 1] = rgb[p * 3 + 1];
    out[p * 4 + 2] = rgb[p * 3 + 2];
    out[p * 4 + 3] = 255;
    filled++;
  }
  // Garde-fou : si un trait n'est pas fermé, un remplissage déborde et le résultat serait faux.
  if (filled === 0 || filled > total * 0.2) throw new Error(`liseré de la carte : ${filled} px`);
  console.log(`liseré de la carte : ${filled} px`);
  return { rgba: out, rgb, width, height };
}

/** Teinte d'une couleur, en degrés (0 à 360). */
function hue(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 0;
  const d = max - min;
  let h;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

/** Recolore le texte terracotta d'un dessin détouré (opacité conservée). */
function recolorInk({ rgba, width, height }, ink) {
  const out = Buffer.from(rgba);
  for (let o = 0; o < out.length; o += 4) {
    if (out[o + 3] === 0) continue;
    const h = hue(out[o], out[o + 1], out[o + 2]);
    if (h < 10 || h > 34) continue;
    out[o] = ink[0];
    out[o + 1] = ink[1];
    out[o + 2] = ink[2];
  }
  return { rgba: out, width, height };
}

/* ---------- Couleurs : sRGB <-> Lab (D65) ---------- */

const toLinear = (v) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};
const fromLinear = (c) => {
  const v = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  return Math.max(0, Math.min(255, Math.round(v * 255)));
};
const WHITE = [0.95047, 1, 1.08883];
const labF = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
const labFInverse = (t) => (t * t * t > 216 / 24389 ? t * t * t : (116 * t - 16) / (24389 / 27));

function rgbToLab(r, g, b) {
  const R = toLinear(r);
  const G = toLinear(g);
  const B = toLinear(b);
  const x = labF((0.4124 * R + 0.3576 * G + 0.1805 * B) / WHITE[0]);
  const y = labF(0.2126 * R + 0.7152 * G + 0.0722 * B);
  const z = labF((0.0193 * R + 0.1192 * G + 0.9505 * B) / WHITE[2]);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

function labToRgb(L, a, b) {
  const fy = (L + 16) / 116;
  const X = labFInverse(fy + a / 500) * WHITE[0];
  const Y = labFInverse(fy);
  const Z = labFInverse(fy - b / 200) * WHITE[2];
  return [
    fromLinear(3.2406 * X - 1.5372 * Y - 0.4986 * Z),
    fromLinear(-0.9689 * X + 1.8758 * Y + 0.0415 * Z),
    fromLinear(0.0557 * X - 0.204 * Y + 1.057 * Z),
  ];
}

const smoothstep = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Pixel dans le cadre `box` (aucun cadre : `null`, rien n'est exclu). */
const inBox = (box, x, y) =>
  box !== null &&
  x >= box.left &&
  x < box.left + box.width &&
  y >= box.top &&
  y < box.top + box.height;

/** Gris du relief : pixels opaques, presque sans couleur, hors du symbole. Luminances triées et teinte moyenne. */
function reliefStats({ rgba, width }, box) {
  const lightness = [];
  let sa = 0;
  let sb = 0;
  for (let o = 0; o < rgba.length; o += 4) {
    if (rgba[o + 3] < 250) continue;
    const p = o / 4;
    if (inBox(box, p % width, Math.floor(p / width))) continue;
    const [L, a, b] = rgbToLab(rgba[o], rgba[o + 1], rgba[o + 2]);
    if (Math.hypot(a, b) > 8) continue;
    lightness.push(L);
    sa += a;
    sb += b;
  }
  lightness.sort((x, y) => x - y);
  return { lightness, a: sa / lightness.length, b: sb / lightness.length };
}

let referenceStats = null;
async function referenceRelief() {
  if (!referenceStats) {
    const keyed = await removeUniformBackground(
      sharp(path.join(SOURCE, `${RELIEF_REFERENCE}.png`)),
    );
    referenceStats = reliefStats(keyed, SYMBOL_BOXES[RELIEF_REFERENCE]);
  }
  return referenceStats;
}

/**
 * Cale le gris du relief sur la référence : correspondance des histogrammes de luminance (le n-ième
 * pourcent de gris devient le n-ième pourcent de la référence) et teinte moyenne de la référence. Les
 * pixels colorés (villes, symboles) sont laissés tels quels, avec une transition douce.
 */
function matchRelief(keyed, box, reference) {
  const { rgba, width } = keyed;
  const target = reliefStats(keyed, box);
  const BINS = 1000;
  const histogram = new Float64Array(BINS + 1);
  for (const L of target.lightness) histogram[Math.round((L / 100) * BINS)]++;
  const lut = new Float64Array(BINS + 1);
  let cumulated = 0;
  const n = target.lightness.length;
  const ref = reference.lightness;
  for (let i = 0; i <= BINS; i++) {
    const quantile = (cumulated + histogram[i] / 2) / n;
    cumulated += histogram[i];
    lut[i] = ref[Math.min(ref.length - 1, Math.floor(quantile * ref.length))];
  }
  for (let o = 0; o < rgba.length; o += 4) {
    if (rgba[o + 3] === 0) continue;
    const p = o / 4;
    if (inBox(box, p % width, Math.floor(p / width))) continue;
    const [L, a, b] = rgbToLab(rgba[o], rgba[o + 1], rgba[o + 2]);
    const w = 1 - smoothstep(8, 20, Math.hypot(a, b));
    if (w === 0) continue;
    const L2 = lut[Math.max(0, Math.min(BINS, Math.round((L / 100) * BINS)))];
    const a2 = reference.a + (a - target.a);
    const b2 = reference.b + (b - target.b);
    const rgb = labToRgb(L + (L2 - L) * w, a + (a2 - a) * w, b + (b2 - b) * w);
    rgba[o] = rgb[0];
    rgba[o + 1] = rgb[1];
    rgba[o + 2] = rgb[2];
  }
}

/**
 * Adoucit le relief : sa luminance est rapprochée d'une version floutée d'elle-même. Le flou ne prend en
 * compte que le gris du relief (convolution normalisée) : les villes, les contours de la carte et le
 * symbole ne déteignent pas, et restent nets (ils sont laissés tels quels, avec une transition douce).
 */
function softenRelief({ rgba, width, height }, box, { sigma, amount }) {
  const total = width * height;
  const lab = new Float32Array(total * 3);
  const weight = new Float32Array(total);
  const weighted = new Float32Array(total);
  for (let p = 0; p < total; p++) {
    const o = p * 4;
    const [L, a, b] = rgbToLab(rgba[o], rgba[o + 1], rgba[o + 2]);
    lab[p * 3] = L;
    lab[p * 3 + 1] = a;
    lab[p * 3 + 2] = b;
    if (rgba[o + 3] < 255 || inBox(box, p % width, Math.floor(p / width))) continue;
    weight[p] = 1 - smoothstep(6, 14, Math.hypot(a, b));
    weighted[p] = L * weight[p];
  }
  const sumWeighted = blurPlane(weighted, width, height, sigma);
  const sumWeight = blurPlane(weight, width, height, sigma);
  for (let p = 0; p < total; p++) {
    if (weight[p] === 0 || sumWeight[p] === 0) continue;
    // Près d'une ville ou d'un bord, le voisinage n'est plus du relief : on n'y touche presque pas.
    const w = amount * weight[p] * smoothstep(0.8, 0.97, sumWeight[p]);
    const L = lab[p * 3];
    const rgb = labToRgb(
      L + (sumWeighted[p] / sumWeight[p] - L) * w,
      lab[p * 3 + 1],
      lab[p * 3 + 2],
    );
    const o = p * 4;
    rgba[o] = rgb[0];
    rgba[o + 1] = rgb[1];
    rgba[o + 2] = rgb[2];
  }
}

/**
 * Ravive le symbole : couleurs plus saturées et un peu plus contrastées (le gris et le bleu de l'eau
 * exceptés). `box.vivid` : gain de saturation ; au-delà de 1, le feuillage terne (peu coloré) est pris
 * aussi. Seuls les pixels du symbole (`painted`, voir `pasteSymbol`) sont touchés, pas la carte voisine.
 */
function vivifySymbol({ rgba, width, height }, box, painted) {
  const strong = box.vivid > 1;
  for (let y = Math.max(0, box.top); y < Math.min(height, box.top + box.height); y++) {
    for (let x = Math.max(0, box.left); x < Math.min(width, box.left + box.width); x++) {
      if (!painted[y * width + x]) continue;
      const o = (y * width + x) * 4;
      // Bord en partie transparent (couleur recalculée) et ombre commune : laissés tels quels.
      if (rgba[o + 3] < 250) continue;
      const [L, a, b] = rgbToLab(rgba[o], rgba[o + 1], rgba[o + 2]);
      const chroma = Math.hypot(a, b);
      const hueAngle = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
      if (hueAngle > 200 && hueAngle < 280) continue; // eau
      // Ombre portée du symbole (beige clair, peu colorée) exclue : elle virerait à l'orange.
      // Ravivage fort : l'ombre portée, beige (teinte entre 30° et 90°) et claire, reste exclue ; le
      // feuillage pâle (vert-jaune, au-delà de 90°) est pris.
      const shadow = hueAngle > 30 && hueAngle < 90 ? smoothstep(55, 68, L) : 0;
      const w = strong
        ? smoothstep(7, 15, chroma) * (1 - smoothstep(80, 92, L)) * (1 - shadow)
        : smoothstep(12, 22, chroma) * (1 - smoothstep(78, 90, L));
      if (w === 0) continue;
      const gain = 1 + box.vivid * w;
      const rgb = labToRgb(L + (L - 50) * (strong ? 0.22 : 0.16) * w, a * gain, b * gain);
      rgba[o] = rgb[0];
      rgba[o + 1] = rgb[1];
      rgba[o + 2] = rgb[2];
    }
  }
}

/* ---------- Cartes des départements : noms des villes et symboles ---------- */

/** Composantes connexes (8 voisins) d'un masque : pixels et cadre de chacune. */
function components(mask, width, height) {
  const seen = new Uint8Array(mask.length);
  const list = [];
  for (let start = 0; start < mask.length; start++) {
    if (!mask[start] || seen[start]) continue;
    const pixels = [start];
    seen[start] = 1;
    let x0 = width;
    let y0 = height;
    let x1 = 0;
    let y1 = 0;
    for (let i = 0; i < pixels.length; i++) {
      const p = pixels[i];
      const x = p % width;
      const y = (p - x) / width;
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const q = ny * width + nx;
          if (mask[q] && !seen[q]) {
            seen[q] = 1;
            pixels.push(q);
          }
        }
      }
    }
    list.push({ pixels, x0, y0, x1, y1 });
  }
  return list;
}

/** Élargit un masque d'un disque de rayon `r`. */
function dilate(mask, width, height, r) {
  const out = new Uint8Array(mask.length);
  const offsets = [];
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r) offsets.push([dx, dy]);
  }
  for (let p = 0; p < mask.length; p++) {
    if (!mask[p]) continue;
    const x = p % width;
    const y = (p - x) / width;
    for (const [dx, dy] of offsets) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < width && ny < height) out[ny * width + nx] = 1;
    }
  }
  return out;
}

/**
 * Remplit les pixels du masque de la zone `id` (`zone` : numéro de zone de chaque pixel) à partir de
 * leurs voisins (couleur et opacité), dans le cadre donné : convolution normalisée, de plus en plus
 * large tant qu'un pixel n'a pas assez de voisins. Les pixels de `keep` ne servent pas de modèle. Seule
 * la zone est remplie : le cadre d'une zone voisine peut la chevaucher sans la retoucher.
 */
function inpaint(rgba, width, mask, { x0, y0, x1, y1 }, keep, zone, id) {
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  const n = w * h;
  const valid = new Float32Array(n);
  const planes = [0, 1, 2, 3].map(() => new Float32Array(n));
  let remaining = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y0 + y) * width + x0 + x;
      const i = y * w + x;
      if (mask[p]) {
        if (zone[p] === id) remaining++;
        continue;
      }
      if (keep[p]) continue; // gardé tel quel, mais pas recopié autour (point d'une ville)
      const o = p * 4;
      const a = rgba[o + 3] / 255;
      valid[i] = 1;
      planes[0][i] = rgba[o] * a;
      planes[1][i] = rgba[o + 1] * a;
      planes[2][i] = rgba[o + 2] * a;
      planes[3][i] = rgba[o + 3];
    }
  }
  const done = new Uint8Array(n);
  const SIGMAS = [2.5, 5, 10, 20];
  for (const sigma of SIGMAS) {
    if (remaining === 0) break;
    const last = sigma === SIGMAS[SIGMAS.length - 1];
    const support = blurPlane(valid, w, h, sigma);
    const sums = planes.map((plane) => blurPlane(plane, w, h, sigma));
    for (let i = 0; i < n; i++) {
      const p = (y0 + Math.floor(i / w)) * width + x0 + (i % w);
      if (!mask[p] || zone[p] !== id || done[i] || support[i] < (last ? 1e-6 : 0.15)) continue;
      done[i] = 1;
      remaining--;
      const alpha = sums[3][i] / support[i];
      const o = p * 4;
      rgba[o + 3] = Math.round(alpha);
      if (alpha < 0.5) continue;
      for (let c = 0; c < 3; c++) {
        rgba[o + c] = Math.max(
          0,
          Math.min(255, Math.round(sums[c][i] / support[i] / (alpha / 255))),
        );
      }
    }
  }
}

/**
 * Points des villes d'une carte (x, y, px de l'original), relevés dans src/lib/v2/departements.ts : la
 * même source que les noms écrits par le site.
 */
async function cityPoints(name) {
  const source = await readFile(path.join(root, "src/lib/v2/departements.ts"), "utf8");
  const block = source.split('slug: "').find((part) => part.startsWith(name));
  if (!block) throw new Error(`${name} : département introuvable dans departements.ts`);
  const cities = block.split("cities:")[1].split("]")[0];
  return [...cities.matchAll(/x: (\d+), y: (\d+)/g)].map((m) => ({
    x: Number(m[1]),
    y: Number(m[2]),
  }));
}

/**
 * Efface les noms des villes dessinés sur une carte (voir ERASE_NAMES) ; le point de chaque ville reste.
 *   1. L'encre terracotta est repérée hors du symbole. La tache sous chaque ville (`cities`) est son
 *      point : gardé, avec son anneau blanc. Le reste, ce sont les lettres.
 *   2. Les lettres, élargies de 4 px (bord adouci), sont remplies à partir des pixels voisins (le voile
 *      clair dessiné sous chaque nom, le relief, l'eau ou le fond transparent), mot par mot.
 */
function eraseDrawnNames({ rgba, width, height }, box, cities) {
  const total = width * height;
  const ink = new Uint8Array(total);
  for (let p = 0; p < total; p++) {
    const o = p * 4;
    if (rgba[o + 3] < 40 || inBox(box, p % width, Math.floor(p / width))) continue;
    const [, a, b] = rgbToLab(rgba[o], rgba[o + 1], rgba[o + 2]);
    const angle = (Math.atan2(b, a) * 180) / Math.PI;
    if (Math.hypot(a, b) > 20 && angle > 15 && angle < 80) ink[p] = 1;
  }
  const letters = new Uint8Array(total);
  const dots = [];
  const blots = components(ink, width, height);
  const owner = new Int32Array(total).fill(-1);
  blots.forEach((c, index) => {
    for (const p of c.pixels) owner[p] = index;
  });
  // Tache de chaque ville : celle de l'encre la plus proche de son point (à 8 px au plus).
  const cityOf = new Map();
  for (const city of cities) {
    let best = -1;
    let bestDistance = 9;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const index = owner[(city.y + dy) * width + city.x + dx];
        if (index >= 0 && Math.hypot(dx, dy) < bestDistance) {
          best = index;
          bestDistance = Math.hypot(dx, dy);
        }
      }
    }
    if (best >= 0) cityOf.set(best, city);
  }
  for (const [index, c] of blots.entries()) {
    const city = cityOf.get(index);
    if (!city) {
      for (const p of c.pixels) letters[p] = 1;
      continue;
    }
    // Le point est un disque plein : ce qui reste de la tache rognée de 4 px (une lettre qui le touche,
    // plus fine, disparaît) donne son centre et son rayon. Le reste de la tache est une lettre.
    let sx = 0;
    let sy = 0;
    let core = 0;
    for (const p of c.pixels) {
      const x = p % width;
      const y = (p - x) / width;
      let solid = true;
      for (let dy = -4; dy <= 4 && solid; dy++) {
        for (let dx = -4; dx <= 4 && solid; dx++) {
          if (dx * dx + dy * dy <= 16 && !ink[(y + dy) * width + x + dx]) solid = false;
        }
      }
      if (!solid || Math.hypot(x - city.x, y - city.y) > 16) continue;
      sx += x;
      sy += y;
      core++;
    }
    const dot = { x: sx / core, y: sy / core, r: Math.sqrt(core / Math.PI) + 4 };
    for (const p of c.pixels) {
      const x = p % width;
      if (Math.hypot(x - dot.x, (p - x) / width - dot.y) > dot.r + 1) letters[p] = 1;
    }
    dots.push({ ...dot, r: dot.r + 3.5 });
  }
  if (dots.length !== cities.length) {
    throw new Error(`points des villes : ${dots.length} trouvés pour ${cities.length} villes`);
  }
  // Point et anneau blanc gardés, sauf l'encre d'une lettre qui le touche (« La Seyne-sur-Mer »).
  const mask = dilate(letters, width, height, 4);
  const keep = new Uint8Array(total);
  for (const dot of dots) {
    for (let y = Math.floor(dot.y - dot.r); y <= Math.ceil(dot.y + dot.r); y++) {
      for (let x = Math.floor(dot.x - dot.r); x <= Math.ceil(dot.x + dot.r); x++) {
        const p = y * width + x;
        if (Math.hypot(x - dot.x, y - dot.y) > dot.r || letters[p]) continue;
        mask[p] = 0;
        keep[p] = 1;
      }
    }
  }
  let erased = 0;
  for (let p = 0; p < total; p++) erased += mask[p];
  const MARGIN = 40;
  const words = components(dilate(mask, width, height, 12), width, height);
  const zone = new Int32Array(total);
  words.forEach((word, index) => {
    for (const p of word.pixels) zone[p] = index + 1;
  });
  for (const [index, word] of words.entries()) {
    inpaint(
      rgba,
      width,
      mask,
      {
        x0: Math.max(0, word.x0 - MARGIN),
        y0: Math.max(0, word.y0 - MARGIN),
        x1: Math.min(width - 1, word.x1 + MARGIN),
        y1: Math.min(height - 1, word.y1 + MARGIN),
      },
      keep,
      zone,
      index + 1,
    );
  }
  console.log(`noms effacés : ${erased} px ; points des villes gardés : ${dots.length}`);
}

/** Le point (x, y) est-il dans le polygone (liste de sommets [x, y]) ? */
function inPolygon(polygon, x, y) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/**
 * Retire des feuilles d'un symbole (voir PRUNE) : dans chaque polygone, tout disparaît sauf le violet des
 * raisins (leur ombre disparaît avec celle de tout le symbole, voir `resizeSymbol`).
 */
function pruneSymbol({ rgba, width }, polygons) {
  let removed = 0;
  for (const polygon of polygons) {
    const xs = polygon.map(([x]) => x);
    const ys = polygon.map(([, y]) => y);
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      for (let x = Math.min(...xs); x <= Math.max(...xs); x++) {
        if (!inPolygon(polygon, x + 0.5, y + 0.5)) continue;
        const o = (y * width + x) * 4;
        if (rgba[o + 3] === 0) continue;
        const [, a, b] = rgbToLab(rgba[o], rgba[o + 1], rgba[o + 2]);
        const angle = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
        if (Math.hypot(a, b) > 6 && (angle > 250 || angle < 5)) continue; // raisin
        rgba[o + 3] = 0;
        removed++;
      }
    }
  }
  console.log(`feuilles retirées : ${removed} px`);
}

/**
 * Ombre portée commune aux trois symboles, recalculée sur le symbole à sa taille finale (px de l'image) :
 * décalage vers le bas à droite, flou, opacité et couleur (brun chaud, comme les ombres dessinées).
 */
const SYMBOL_SHADOW = { dx: 4, dy: 7, sigma: 5, opacity: 0.26, color: [100, 72, 45] };

/**
 * Met le symbole à la taille commune (voir SYMBOL_SIZE), avec la même ombre que les autres :
 *   1. le symbole est repéré : pixels colorés du cadre et tout ce qui les touche ;
 *   2. il est élagué s'il le faut (`prune`, voir PRUNE) ;
 *   3. son ombre dessinée et le papier autour (restés opaques au détourage) disparaissent, sauf sur 3 px
 *      autour du dessin, où ce qui est plus sombre que le papier (bord des formes) s'efface en douceur ;
 *   4. il est découpé (retiré de l'image), agrandi ou réduit, et reçoit l'ombre commune (SYMBOL_SHADOW).
 * Renvoie le calque à poser avec `pasteSymbol` : son coin `box.anchor` (bas gauche ou bas droit) tombe au
 * point donné. Le symbole est reposé après le réglage du relief, qui traite ainsi toute la carte, même
 * tout contre le symbole.
 */
async function resizeSymbol(keyed, box, prune) {
  const { rgba, width, height, bg } = keyed;
  const total = width * height;
  const present = new Uint8Array(total);
  for (let y = box.top; y < box.top + box.height; y++) {
    for (let x = box.left; x < box.left + box.width; x++) {
      const p = y * width + x;
      if (rgba[p * 4 + 3] > 8) present[p] = 1;
    }
  }
  const region = new Uint8Array(total);
  for (const c of components(present, width, height)) {
    const colored = c.pixels.some((p) => {
      const o = p * 4;
      if (rgba[o + 3] < 200) return false;
      const [, a, b] = rgbToLab(rgba[o], rgba[o + 1], rgba[o + 2]);
      return Math.hypot(a, b) > 20;
    });
    if (colored) for (const p of c.pixels) region[p] = 1;
  }
  // Un symbole coupé par le bord du cadre : le cadre est trop petit, ou il touche la carte.
  for (let p = 0; p < total; p++) {
    if (!region[p]) continue;
    const x = p % width;
    const y = (p - x) / width;
    if (
      x === box.left ||
      y === box.top ||
      x === box.left + box.width - 1 ||
      y === box.top + box.height - 1
    ) {
      throw new Error(`symbole coupé par son cadre en ${x}, ${y}`);
    }
  }

  // 2. Feuilles retirées.
  if (prune) pruneSymbol(keyed, prune);

  // 3. Le dessin : ce qui n'est ni papier ni ombre (beige ou gris clair, couleur prise sur le papier : au
  // bord du fond, les pixels sont déjà en partie transparents), trous compris (reflets clairs d'une
  // feuille). Autour, le papier s'efface en 3 px.
  const PAPER_FADE = 3;
  const core = new Uint8Array(total);
  for (let p = 0; p < total; p++) {
    const o = p * 4;
    if (!region[p] || rgba[o + 3] === 0) continue;
    const coverage = rgba[o + 3] / 255;
    const color = [0, 1, 2].map((c) => bg[c] + (rgba[o + c] - bg[c]) * coverage);
    const [L, a, b] = rgbToLab(color[0], color[1], color[2]);
    const chroma = Math.hypot(a, b);
    const angle = (Math.atan2(b, a) * 180) / Math.PI;
    // L'ombre prend un peu la couleur du dessin (vert sous la vigne) : jusqu'à 100° de teinte. Un pixel du
    // dessin pris à tort pour du papier, au bord d'une forme, reste visible (voir plus bas) ; plus loin,
    // c'est un reflet entouré par le dessin : un trou, rebouché.
    const paper = L >= 55 && chroma <= 34 && (chroma <= 6 || (angle >= 30 && angle <= 100));
    if (!paper) core[p] = 1;
  }
  let bx0 = width;
  let by0 = height;
  let bx1 = 0;
  let by1 = 0;
  for (let p = 0; p < total; p++) {
    if (!region[p]) continue;
    const x = p % width;
    const y = (p - x) / width;
    bx0 = Math.min(bx0, x);
    by0 = Math.min(by0, y);
    bx1 = Math.max(bx1, x);
    by1 = Math.max(by1, y);
  }
  // Trous : ce qui n'est pas relié au bord du cadre sans traverser le dessin.
  const outside = new Uint8Array(total);
  const stack = [];
  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      if (x !== bx0 && x !== bx1 && y !== by0 && y !== by1) continue;
      const p = y * width + x;
      if (!core[p] && !outside[p]) {
        outside[p] = 1;
        stack.push(p);
      }
    }
  }
  while (stack.length > 0) {
    const p = stack.pop();
    const x = p % width;
    const y = (p - x) / width;
    for (const [nx, ny] of [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ]) {
      if (nx < bx0 || nx > bx1 || ny < by0 || ny > by1) continue;
      const q = ny * width + nx;
      if (core[q] || outside[q]) continue;
      outside[q] = 1;
      stack.push(q);
    }
  }
  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      const p = y * width + x;
      if (!outside[p] && region[p]) core[p] = 1;
    }
  }
  for (let p = 0; p < total; p++) {
    if (!region[p] || core[p] || rgba[p * 4 + 3] === 0) continue;
    const x = p % width;
    const y = (p - x) / width;
    let distance = Infinity;
    for (let dy = -PAPER_FADE; dy <= PAPER_FADE; dy++) {
      for (let dx = -PAPER_FADE; dx <= PAPER_FADE; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height || !core[ny * width + nx]) continue;
        distance = Math.min(distance, Math.hypot(dx, dy));
      }
    }
    // Papier : « couleur vers alpha » vers le fond (seulement ce qui est plus sombre que lui : le papier
    // éclairé, plus clair que la page, ferait un liseré blanc), atténué avec la distance au dessin.
    const keep = 1 - smoothstep(1, PAPER_FADE + 0.5, distance);
    const o = p * 4;
    const coverage = rgba[o + 3] / 255;
    const color = [0, 1, 2].map((c) => bg[c] + (rgba[o + c] - bg[c]) * coverage);
    let alpha = 0;
    for (let c = 0; c < 3; c++) alpha = Math.max(alpha, (bg[c] - color[c]) / bg[c]);
    alpha = Math.min(1, alpha) * keep;
    if (alpha < 0.01) {
      rgba[o + 3] = 0;
      continue;
    }
    const strength = Math.min(1, alpha / keep);
    for (let c = 0; c < 3; c++) {
      rgba[o + c] = Math.max(0, Math.min(255, Math.round(bg[c] + (color[c] - bg[c]) / strength)));
    }
    rgba[o + 3] = Math.round(alpha * 255);
  }

  // 4. Découpe (cadre du symbole opaque pour la taille), mise à l'échelle, ombre et pose.
  let x0 = width;
  let y0 = height;
  let x1 = 0;
  let y1 = 0;
  let sx0 = width;
  let sy0 = height;
  let sx1 = 0;
  let sy1 = 0;
  for (let p = 0; p < total; p++) {
    if (!region[p] || rgba[p * 4 + 3] === 0) continue;
    const x = p % width;
    const y = (p - x) / width;
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
    if (rgba[p * 4 + 3] < 128) continue;
    sx0 = Math.min(sx0, x);
    sy0 = Math.min(sy0, y);
    sx1 = Math.max(sx1, x);
    sy1 = Math.max(sy1, y);
  }
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  const crop = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y0 + y) * width + x0 + x;
      if (!region[p]) continue;
      rgba.copy(crop, (y * w + x) * 4, p * 4, p * 4 + 4);
      rgba[p * 4 + 3] = 0;
    }
  }
  const factor = SYMBOL_SIZE / Math.hypot(sx1 - sx0, sy1 - sy0);
  const nw = Math.round(w * factor);
  const nh = Math.round(h * factor);
  const scaled = await sharp(crop, { raw: { width: w, height: h, channels: 4 } })
    .resize({ width: nw, height: nh, kernel: "lanczos3" })
    .raw()
    .toBuffer();

  // Ombre commune, sous le symbole réduit (marge autour pour le flou et le décalage).
  const { dx, dy, sigma } = SYMBOL_SHADOW;
  const margin = Math.ceil(sigma * 3) + Math.max(dx, dy);
  const pw = nw + 2 * margin;
  const ph = nh + 2 * margin;
  const silhouette = new Float32Array(pw * ph);
  for (let y = 0; y < nh; y++) {
    for (let x = 0; x < nw; x++) {
      const tx = x + margin + dx;
      const ty = y + margin + dy;
      silhouette[ty * pw + tx] = scaled[(y * nw + x) * 4 + 3] / 255;
    }
  }
  const shadow = blurPlane(silhouette, pw, ph, sigma);

  // Position du coin d'ancrage (bord du symbole opaque) dans l'image réduite.
  const [ax, ay, side] = box.anchor;
  const cornerX = ((side === "right" ? sx1 : sx0) - x0) * factor;
  const cornerY = (sy1 - y0) * factor;
  const left = Math.round(ax - cornerX) - margin;
  const top = Math.round(ay - cornerY) - margin;
  console.log(
    `symbole : ${sx1 - sx0 + 1} x ${sy1 - sy0 + 1} px -> x ${factor.toFixed(2)}, posé en ${left + margin}, ${top + margin} (${nw} x ${nh})`,
  );
  return {
    left,
    top,
    width: pw,
    height: ph,
    margin,
    scaled,
    scaledWidth: nw,
    scaledHeight: nh,
    shadow,
  };
}

/**
 * Pose sur l'image le symbole préparé par `resizeSymbol` : le symbole sur son ombre, puis le tout sur
 * l'image. Renvoie le masque des pixels du symbole lui-même (ombre exclue).
 */
function pasteSymbol({ rgba, width, height }, layer) {
  const {
    left,
    top,
    width: pw,
    height: ph,
    margin,
    scaled,
    scaledWidth: nw,
    scaledHeight: nh,
  } = layer;
  const { opacity, color: shade } = SYMBOL_SHADOW;
  const painted = new Uint8Array(width * height);
  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      const tx = left + x;
      const ty = top + y;
      if (tx < 0 || ty < 0 || tx >= width || ty >= height) continue;
      const sx = x - margin;
      const sy = y - margin;
      const inside = sx >= 0 && sy >= 0 && sx < nw && sy < nh;
      const s = (sy * nw + sx) * 4;
      const fa = inside ? scaled[s + 3] / 255 : 0;
      const ha = layer.shadow[y * pw + x] * opacity;
      const la = fa + ha * (1 - fa);
      if (la === 0) continue;
      if (fa > 0) painted[ty * width + tx] = 1;
      const layerColor = [0, 1, 2].map(
        (c) => ((inside ? scaled[s + c] : 0) * fa + shade[c] * ha * (1 - fa)) / la,
      );
      const d = (ty * width + tx) * 4;
      const da = rgba[d + 3] / 255;
      const oa = la + da * (1 - la);
      for (let c = 0; c < 3; c++) {
        rgba[d + c] = Math.round((layerColor[c] * la + rgba[d + c] * da * (1 - la)) / oa);
      }
      rgba[d + 3] = Math.round(oa * 255);
    }
  }
  return painted;
}

const toSharp = ({ rgba, width, height }) => sharp(rgba, { raw: { width, height, channels: 4 } });

/** Flou gaussien séparable d'un plan de flottants (bords à zéro : sert à la convolution normalisée). */
function blurPlane(plane, w, h, sigma) {
  const radius = Math.ceil(sigma * 3);
  const kernel = [];
  let sum = 0;
  for (let i = -radius; i <= radius; i++) {
    const v = Math.exp(-(i * i) / (2 * sigma * sigma));
    kernel.push(v);
    sum += v;
  }
  for (let i = 0; i < kernel.length; i++) kernel[i] /= sum;
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let i = -radius; i <= radius; i++) {
        const xx = x + i;
        if (xx >= 0 && xx < w) s += plane[y * w + xx] * kernel[i + radius];
      }
      tmp[y * w + x] = s;
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let i = -radius; i <= radius; i++) {
        const yy = y + i;
        if (yy >= 0 && yy < h) s += tmp[yy * w + x] * kernel[i + radius];
      }
      out[y * w + x] = s;
    }
  }
  return out;
}

/**
 * Restes du halo du soleil sur la ligne, une fois le soleil séparé : un arc pointillé (l'ancien bord du
 * soleil) et un voile pâle au-dessus de l'anneau du « 0 », qui salissaient le dessin. Dans le disque du
 * soleil (élargi de 12 px) et au-dessus du centre de l'anneau (en dessous : l'ombre du « 0 », gardée) :
 *   - les petits îlots opaques (moins de 300 px), détachés du fil, disparaissent ;
 *   - les pixels pâles (alpha < 200) à plus de 2 px du fil deviennent transparents.
 */
function cleanSunResidue({ rgba, width, height }, { sun, ring }) {
  const radius = sun.r + 12;
  const inZone = (x, y) => y < ring.cy && Math.hypot(x - sun.cx, y - sun.cy) <= radius;
  const strong = (p) => rgba[p * 4 + 3] >= 200;
  const x0 = Math.max(0, Math.floor(sun.cx - radius));
  const x1 = Math.min(width - 1, Math.ceil(sun.cx + radius));
  const y0 = Math.max(0, Math.floor(sun.cy - radius));
  const y1 = Math.min(height - 1, Math.ceil(ring.cy));

  // Îlots opaques : taille de chaque composante (remplissage arrêté au-delà de 300 px : c'est le fil).
  const seen = new Uint8Array(width * height);
  const wire = new Uint8Array(width * height);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const start = y * width + x;
      if (seen[start] || !strong(start)) continue;
      const component = [start];
      seen[start] = 1;
      for (let i = 0; i < component.length && component.length <= 300; i++) {
        const p = component[i];
        const px = p % width;
        const py = (p - px) / width;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nx = px + dx;
          const ny = py + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const q = ny * width + nx;
          if (seen[q] || !strong(q)) continue;
          seen[q] = 1;
          component.push(q);
        }
      }
      const isWire = component.length > 300;
      for (const p of component) {
        if (isWire) wire[p] = 1;
        else if (inZone(p % width, Math.floor(p / width))) rgba[p * 4 + 3] = 0;
      }
    }
  }

  let cleared = 0;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const p = y * width + x;
      const alpha = rgba[p * 4 + 3];
      if (alpha === 0 || alpha >= 200 || !inZone(x, y)) continue;
      let near = false;
      for (let dy = -2; dy <= 2 && !near; dy++) {
        for (let dx = -2; dx <= 2 && !near; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < width && ny < height && wire[ny * width + nx]) near = true;
        }
      }
      if (near) continue;
      rgba[p * 4 + 3] = 0;
      cleared++;
    }
  }
  console.log(`restes du halo du soleil : ${cleared} px`);
}

/** Agrandit un dessin détouré au double, bord du trait raffermi (voir HIGH_DENSITY). */
async function doubleDensity({ rgba, width, height }) {
  const w = width * 2;
  const h = height * 2;
  const up = await sharp(rgba, { raw: { width, height, channels: 4 } })
    .resize({ width: w, height: h, kernel: "lanczos3" })
    .raw()
    .toBuffer();
  const alpha = Buffer.alloc(w * h);
  for (let p = 0; p < w * h; p++) alpha[p] = up[p * 4 + 3];
  const blurred = await sharp(alpha, { raw: { width: w, height: h, channels: 1 } })
    .blur(1.3)
    .extractChannel(0)
    .raw()
    .toBuffer();
  for (let p = 0; p < w * h; p++) {
    const a = alpha[p];
    const b = blurred[p];
    // Masque flou appliqué à l'opacité, seulement sur le bord du trait (opaque d'un côté au moins).
    const t = Math.min(1, Math.max(0, (Math.max(a, b) - 110) / 80));
    up[p * 4 + 3] = Math.max(0, Math.min(255, Math.round(a + t * (a - b))));
  }
  return { rgba: up, width: w, height: h };
}

/**
 * Sépare le soleil du fil (voir SUN_SEPARATION). Modifie `keyed.rgba` en place (la ligne sans soleil) et
 * renvoie l'image du soleil seul (RGBA brut, côté 2 x half).
 */
function separateSun(keyed, { sun, ring }) {
  const { rgba, rgb, width, bg } = keyed;
  const at = (x, y, c) => rgb[(y * width + x) * 3 + c];

  // 1. Bord intérieur du fil de l'anneau, relevé tous les degrés : premier pixel nettement coloré vu du centre.
  const innerRadius = new Float32Array(360).fill(52);
  for (let deg = 0; deg < 360; deg++) {
    const a = (deg * Math.PI) / 180;
    for (let r = 20; r < 80; r += 0.5) {
      const x = Math.round(ring.cx + Math.cos(a) * r);
      const y = Math.round(ring.cy + Math.sin(a) * r);
      if (at(x, y, 1) < 175) {
        innerRadius[deg] = r;
        break;
      }
    }
  }
  // Lissage (médiane sur 7 degrés) : le relevé ne doit pas être heurté par un pixel de grain.
  const smooth = new Float32Array(360);
  for (let deg = 0; deg < 360; deg++) {
    const window = [];
    for (let k = -3; k <= 3; k++) window.push(innerRadius[(deg + k + 360) % 360]);
    window.sort((a, b) => a - b);
    smooth[deg] = window[3];
  }
  const ringInnerAt = (x, y) => {
    const deg = Math.round((Math.atan2(y - ring.cy, x - ring.cx) * 180) / Math.PI + 360) % 360;
    return smooth[deg];
  };
  const ringDistance = (x, y) => Math.hypot(x - ring.cx, y - ring.cy) - ringInnerAt(x, y);

  // 2. Couleur du soleil : pixels sûrs (dans le disque, loin du fil et de son ombre), puis convolution normalisée.
  const side = sun.half * 2;
  const x0 = Math.round(sun.cx) - sun.half;
  const y0 = Math.round(sun.cy) - sun.half;
  const sunDistance = (x, y) => Math.hypot(x - sun.cx, y - sun.cy);
  const values = [0, 1, 2].map(() => new Float32Array(side * side));
  const weight = new Float32Array(side * side);
  for (let j = 0; j < side; j++) {
    for (let i = 0; i < side; i++) {
      const x = x0 + i;
      const y = y0 + j;
      if (sunDistance(x, y) > sun.r - 4 || ringDistance(x, y) < 20) continue;
      weight[j * side + i] = 1;
      for (let c = 0; c < 3; c++) values[c][j * side + i] = at(x, y, c);
    }
  }
  const wNear = blurPlane(weight, side, side, 8);
  const wFar = blurPlane(weight, side, side, 28);
  const estimate = [0, 1, 2].map((c) => {
    const near = blurPlane(values[c], side, side, 8);
    const far = blurPlane(values[c], side, side, 28);
    const out = new Float32Array(side * side);
    for (let p = 0; p < side * side; p++) {
      const t = Math.min(1, wNear[p] / 0.08);
      const a = wNear[p] > 1e-4 ? near[p] / wNear[p] : 0;
      const b = wFar[p] > 1e-6 ? far[p] / wFar[p] : bg[c];
      out[p] = t * a + (1 - t) * b;
    }
    return out;
  });

  // 3. Image du soleil seul : couleur reconstituée, bord anti-crénelé.
  const coverage = (x, y) =>
    Math.max(0, Math.min(1, (sun.r - 0.3 - sunDistance(x, y)) / 1.6 + 0.5));
  const sunRgba = Buffer.alloc(side * side * 4);
  for (let j = 0; j < side; j++) {
    for (let i = 0; i < side; i++) {
      const o = (j * side + i) * 4;
      const c = coverage(x0 + i, y0 + j);
      for (let k = 0; k < 3; k++) sunRgba[o + k] = Math.round(estimate[k][j * side + i]);
      sunRgba[o + 3] = Math.round(c * 255);
    }
  }

  // 4. Fil sans soleil : sur le disque (et sa frange), « couleur vers alpha » par rapport à la couleur du soleil.
  const rawAlpha = new Float32Array(side * side);
  const baseColor = [0, 1, 2].map(() => new Float32Array(side * side));
  for (let j = 0; j < side; j++) {
    for (let i = 0; i < side; i++) {
      const x = x0 + i;
      const y = y0 + j;
      if (sunDistance(x, y) > sun.r + 4) continue;
      const c = coverage(x, y);
      let alpha = 0;
      for (let k = 0; k < 3; k++) {
        const b = c * estimate[k][j * side + i] + (1 - c) * bg[k];
        baseColor[k][j * side + i] = b;
        const v = at(x, y, k);
        const channel = v > b ? (v - b) / (255 - b) : (b - v) / b;
        alpha = Math.max(alpha, channel);
      }
      rawAlpha[j * side + i] = Math.min(1, alpha);
    }
  }
  // Médiane 3 x 3 : le grain du soleil (pixels isolés) disparaît, l'ombre du fil (étendue) reste.
  const medianAlpha = (i, j) => {
    const v = [];
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        const ii = Math.min(side - 1, Math.max(0, i + di));
        const jj = Math.min(side - 1, Math.max(0, j + dj));
        v.push(rawAlpha[jj * side + ii]);
      }
    }
    v.sort((a, b) => a - b);
    return v[4];
  };
  for (let j = 0; j < side; j++) {
    for (let i = 0; i < side; i++) {
      const x = x0 + i;
      const y = y0 + j;
      if (sunDistance(x, y) > sun.r + 4) continue;
      const o = (y * width + x) * 4;
      const alpha = rawAlpha[j * side + i];
      const base = [0, 1, 2].map((k) => baseColor[k][j * side + i]);
      // Près du fil (bord + ombre portée) on garde les faibles opacités ; plus loin, ce n'est que le grain
      // du soleil : seuil bien plus haut.
      const threshold = ringDistance(x, y) <= 24 ? 0.07 : 0.4;
      if (medianAlpha(i, j) < threshold || alpha < threshold * 0.6) {
        rgba[o + 3] = 0;
      } else if (alpha > 0.85) {
        for (let k = 0; k < 3; k++) rgba[o + k] = at(x, y, k);
        rgba[o + 3] = 255;
      } else {
        for (let k = 0; k < 3; k++) {
          const v = base[k] + (at(x, y, k) - base[k]) / alpha;
          rgba[o + k] = Math.max(0, Math.min(255, Math.round(v)));
        }
        rgba[o + 3] = Math.round(alpha * 255);
      }
    }
  }

  // 5. Intérieur de l'anneau du « 0 » : pixels d'origine, opaques (jusque sous le bord du fil), pour cacher
  //    le soleil comme sur le dessin d'origine.
  for (let y = Math.floor(ring.cy - 80); y < ring.cy + 80; y++) {
    for (let x = Math.floor(ring.cx - 80); x < ring.cx + 80; x++) {
      if (x < 0 || x >= width) continue;
      if (Math.hypot(x - ring.cx, y - ring.cy) > ringInnerAt(x, y) + 2.5) continue;
      const o = (y * width + x) * 4;
      for (let k = 0; k < 3; k++) rgba[o + k] = at(x, y, k);
      rgba[o + 3] = 255;
    }
  }

  return { rgba: sunRgba, side };
}

/**
 * Écrit `output`-<largeur>.avif et .webp (nom révisé, voir REVISIONS), avec les largeurs et la qualité réglées pour `name`.
 * `width` : largeur de l'original (jamais d'agrandissement).
 */
async function writeWidths(output, name, image, width) {
  const file = served(output);
  const widths = (WIDTHS[name] ?? DEFAULT_WIDTHS).filter((w) => w <= width);
  const quality = QUALITY[name] ?? DEFAULT_QUALITY;

  for (const w of widths) {
    // Les versions réduites de la carte sont légèrement accentuées : texte et contours restent nets.
    let resized = image.clone().resize({ width: w });
    if (name in QUALITY && w < width) resized = resized.sharpen({ sigma: 0.8, m1: 0.6, m2: 1.6 });
    await resized
      .clone()
      .avif({ quality: quality.avif, effort: 6 })
      .toFile(path.join(OUT, `${file}-${w}.avif`));
    await resized
      .clone()
      .webp({ quality: quality.webp, effort: 6 })
      .toFile(path.join(OUT, `${file}-${w}.webp`));
  }
  console.log(`${file} : ${widths.join(", ")} px`);
}

await mkdir(OUT, { recursive: true });
// Sans argument : toutes les photos. Avec des noms (`npm run assets:photos -- hero carte-france`) : celles-là seulement.
const only = process.argv.slice(2);
const files = (await readdir(SOURCE)).filter(
  (file) =>
    /\.(png|jpe?g)$/i.test(file) &&
    !RETIRED.has(path.parse(file).name) &&
    (only.length === 0 || only.includes(path.parse(file).name)),
);

for (const file of files) {
  const name = path.parse(file).name;
  const source = sharp(path.join(SOURCE, file));
  const { width = 0 } = await source.metadata();
  let original = GRADE[name] ? source.clone().modulate(GRADE[name]) : source;
  if (SOLID_DRAWINGS.has(name)) {
    const keyed = await keySolidDrawing(source);
    const base = OUTLINE_GAP.has(name) ? fillOutlineGap(keyed) : keyed;
    original = toSharp(base);
    const light = LIGHT_VARIANTS[name];
    if (light) await writeWidths(light.output, name, toSharp(recolorInk(base, light.ink)), width);
  }
  if (TRANSPARENT_BACKGROUND.has(name)) {
    const keyed = await removeUniformBackground(source, { interiors: CLEAR_INTERIORS.has(name) });
    const symbol = SYMBOL_BOXES[name];
    if (symbol) {
      if (ERASE_NAMES.has(name)) eraseDrawnNames(keyed, symbol, await cityPoints(name));
      // Symbole retiré et mis à la taille commune, puis reposé une fois le relief réglé (sur la carte
      // seule : rien n'en est exclu, même tout contre le symbole). Seuls ses pixels sont ravivés.
      const layer = await resizeSymbol(keyed, symbol, PRUNE[name]);
      if (RELIEF_SOFTEN[name]) softenRelief(keyed, null, RELIEF_SOFTEN[name]);
      if (RELIEF_MATCH.has(name)) matchRelief(keyed, null, await referenceRelief());
      const painted = pasteSymbol(keyed, layer);
      vivifySymbol(keyed, { ...layer, vivid: symbol.vivid }, painted);
    }
    const separation = SUN_SEPARATION[name];
    if (separation) {
      const { rgba, side } = separateSun(keyed, separation);
      cleanSunResidue(keyed, separation);
      const sunImage = sharp(rgba, { raw: { width: side, height: side, channels: 4 } });
      await sunImage
        .clone()
        .avif({ quality: 80, effort: 6 })
        .toFile(path.join(OUT, `${separation.output}.avif`));
      await sunImage
        .clone()
        .webp({ quality: 94, alphaQuality: 100, effort: 6 })
        .toFile(path.join(OUT, `${separation.output}.webp`));
      console.log(`${separation.output} : ${side} x ${side} px`);
      if (HIGH_DENSITY.has(name)) {
        const sun2x = sunImage.clone().resize({ width: side * 2, kernel: "lanczos3" });
        await sun2x
          .clone()
          .avif({ quality: 80, effort: 6 })
          .toFile(path.join(OUT, `${separation.output}-2x.avif`));
        await sun2x
          .clone()
          .webp({ quality: 94, alphaQuality: 100, effort: 6 })
          .toFile(path.join(OUT, `${separation.output}-2x.webp`));
        console.log(`${separation.output}-2x : ${side * 2} x ${side * 2} px`);
      }
    }
    for (const [index, x] of (LIAISONS[name] ?? []).entries()) {
      const column = Buffer.alloc(2 * keyed.height * 4);
      for (let y = 0; y < keyed.height; y++) {
        const from = (y * keyed.width + x) * 4;
        keyed.rgba.copy(column, y * 8, from, from + 4);
        keyed.rgba.copy(column, y * 8 + 4, from, from + 4);
      }
      await sharp(column, { raw: { width: 2, height: keyed.height, channels: 4 } })
        .webp({ lossless: true })
        .toFile(path.join(OUT, `engagements-liaison-${index + 1}.webp`));
    }
    original = toSharp(keyed);
    if (HIGH_DENSITY.has(name)) {
      const double = await doubleDensity(keyed);
      const quality = QUALITY[name] ?? DEFAULT_QUALITY;
      const file = `${served(name)}-${double.width}`;
      await toSharp(double)
        .avif({ quality: quality.avif, effort: 6 })
        .toFile(path.join(OUT, `${file}.avif`));
      await toSharp(double)
        .webp({ quality: quality.webp, effort: 6 })
        .toFile(path.join(OUT, `${file}.webp`));
      console.log(`${file} : ${double.width} x ${double.height} px`);
      // Tronçons étirés, relevés dans la version fine aux mêmes colonnes (raccords aussi nets que le fil).
      for (const [index, x] of (LIAISONS[name] ?? []).entries()) {
        const column = Buffer.alloc(2 * double.height * 4);
        for (let y = 0; y < double.height; y++) {
          const from = (y * double.width + x * 2) * 4;
          double.rgba.copy(column, y * 8, from, from + 4);
          double.rgba.copy(column, y * 8 + 4, from, from + 4);
        }
        await sharp(column, { raw: { width: 2, height: double.height, channels: 4 } })
          .webp({ lossless: true })
          .toFile(path.join(OUT, `engagements-liaison-${index + 1}-2x.webp`));
      }
    }
  }
  await writeWidths(name, name, original, width);
}
