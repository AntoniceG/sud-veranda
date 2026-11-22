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

// Le hero est servi jusqu'à pleine largeur ; les autres photos s'affichent en petit (tuiles, arche).
const WIDTHS = { hero: [828, 1200, 1672] };
const DEFAULT_WIDTHS = [480, 960];

await mkdir(OUT, { recursive: true });
const files = (await readdir(SOURCE)).filter((file) => /\.(png|jpe?g)$/i.test(file));

for (const file of files) {
  const name = path.parse(file).name;
  const original = sharp(path.join(SOURCE, file));
  const { width = 0 } = await original.metadata();
  const widths = (WIDTHS[name] ?? DEFAULT_WIDTHS).filter((w) => w <= width);

  for (const w of widths) {
    const resized = original.clone().resize({ width: w });
    await resized
      .clone()
      .avif({ quality: 58, effort: 5 })
      .toFile(path.join(OUT, `${name}-${w}.avif`));
    await resized
      .clone()
      .webp({ quality: 80, effort: 5 })
      .toFile(path.join(OUT, `${name}-${w}.webp`));
  }
  console.log(`${name} : ${widths.join(", ")} px`);
}
