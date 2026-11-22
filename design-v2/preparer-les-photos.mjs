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
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(root, "design-v2/photos-source");
const OUT = path.join(root, "public/img/photos");

// Le hero est servi jusqu'à pleine largeur ; les autres photos s'affichent en tuiles (480, 960) et en
// plein écran dans la visionneuse (1280). La carte a ses propres largeurs.
const WIDTHS = {
  hero: [828, 1200, 1672],
  "carte-france": [700, 1050, 1402],
  "engagements-ligne": [2000],
};

// La carte contient du texte et des contours fins : on la compresse beaucoup moins que les photos.
const QUALITY = {
  "carte-france": { avif: 82, webp: 96 },
  "engagements-ligne": { avif: 84, webp: 96 },
};
const DEFAULT_QUALITY = { avif: 58, webp: 80 };
const DEFAULT_WIDTHS = [480, 960, 1280];

// Images dont le fond uni devient transparent (la carte se pose sur n'importe quelle section).
const TRANSPARENT_BACKGROUND = new Set(["carte-france", "engagements-ligne"]);

// Dessins au trait sans aplat blanc à préserver : le fond devient transparent aussi à l'intérieur des formes.
const CLEAR_INTERIORS = new Set(["engagements-ligne"]);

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

await mkdir(OUT, { recursive: true });
// Sans argument : toutes les photos. Avec des noms (`npm run assets:photos -- hero carte-france`) : celles-là seulement.
const only = process.argv.slice(2);
const files = (await readdir(SOURCE)).filter(
  (file) =>
    /\.(png|jpe?g)$/i.test(file) && (only.length === 0 || only.includes(path.parse(file).name)),
);

for (const file of files) {
  const name = path.parse(file).name;
  const source = sharp(path.join(SOURCE, file));
  const { width = 0 } = await source.metadata();
  let original = source;
  if (TRANSPARENT_BACKGROUND.has(name)) {
    const keyed = await removeUniformBackground(source, { interiors: CLEAR_INTERIORS.has(name) });
    const separation = SUN_SEPARATION[name];
    if (separation) {
      const { rgba, side } = separateSun(keyed, separation);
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
  }
  const widths = (WIDTHS[name] ?? DEFAULT_WIDTHS).filter((w) => w <= width);
  const quality = QUALITY[name] ?? DEFAULT_QUALITY;

  for (const w of widths) {
    // Les versions réduites de la carte sont légèrement accentuées : texte et contours restent nets.
    let resized = original.clone().resize({ width: w });
    if (name in QUALITY && w < width) resized = resized.sharpen({ sigma: 0.8, m1: 0.6, m2: 1.6 });
    await resized
      .clone()
      .avif({ quality: quality.avif, effort: 6 })
      .toFile(path.join(OUT, `${name}-${w}.avif`));
    await resized
      .clone()
      .webp({ quality: quality.webp, effort: 6 })
      .toFile(path.join(OUT, `${name}-${w}.webp`));
  }
  console.log(`${name} : ${widths.join(", ")} px`);
}
