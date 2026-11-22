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
  "engagements-fil": [1000, 2000],
};

// La carte contient du texte et des contours fins : on la compresse beaucoup moins que les photos.
const QUALITY = {
  "carte-france": { avif: 82, webp: 96 },
  "engagements-fil": { avif: 84, webp: 96 },
};
const DEFAULT_QUALITY = { avif: 58, webp: 80 };
const DEFAULT_WIDTHS = [480, 960, 1280];

// Images dont le fond uni devient transparent (la carte se pose sur n'importe quelle section).
const TRANSPARENT_BACKGROUND = new Set(["carte-france", "engagements-fil"]);

// Dessins au trait sans aplat blanc à préserver : le fond devient transparent aussi à l'intérieur des formes.
const CLEAR_INTERIORS = new Set(["engagements-fil"]);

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
  return sharp(out, { raw: { width, height, channels: 4 } });
}

await mkdir(OUT, { recursive: true });
// Sans argument : toutes les photos. Avec des noms (`npm run assets:photos -- hero carte-france`) : celles-là seulement.
const only = process.argv.slice(2);
const files = (await readdir(SOURCE)).filter(
  (file) => /\.(png|jpe?g)$/i.test(file) && (only.length === 0 || only.includes(path.parse(file).name)),
);

for (const file of files) {
  const name = path.parse(file).name;
  const source = sharp(path.join(SOURCE, file));
  const { width = 0 } = await source.metadata();
  const original = TRANSPARENT_BACKGROUND.has(name)
    ? await removeUniformBackground(source, { interiors: CLEAR_INTERIORS.has(name) })
    : source;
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
