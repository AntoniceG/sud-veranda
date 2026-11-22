/**
 * Fabrique une copie de la photo du hero quadrillée tous les 10 %, pour repérer les zones qui
 * bougent (arbres, lavande) quand on change de photo : voir `ZONES` dans
 * src/components/v2/hero-photo.tsx (coordonnées en % de la photo).
 *
 * Usage : node design-v2/grille-reperage.mjs [photo] [sortie]
 *   par défaut : design-v2/photos-source/hero.png → design-v2/grille-hero.jpg (non versionnée)
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const input = process.argv[2] ?? path.join(root, "design-v2/photos-source/hero.png");
const output = process.argv[3] ?? path.join(root, "design-v2/grille-hero.jpg");

const W = 1400;
const H = Math.round((W * 941) / 1672);

let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">`;
for (let pct = 0; pct <= 100; pct += 10) {
  const x = (pct / 100) * W;
  const y = (pct / 100) * H;
  svg += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#ff0" opacity=".8"/>`;
  svg += `<text x="${x + 3}" y="14" font-size="13" fill="#ff0" stroke="#000" stroke-width=".5">${pct}</text>`;
  svg += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#0ff" opacity=".8"/>`;
  svg += `<text x="3" y="${y + 13}" font-size="13" fill="#0ff" stroke="#000" stroke-width=".5">${pct}</text>`;
}
svg += "</svg>";

await sharp(input)
  .resize({ width: W })
  .composite([{ input: Buffer.from(svg) }])
  .jpeg({ quality: 82 })
  .toFile(output);
console.log(`Grille écrite : ${output}`);
