/**
 * Fabrique les deux « avant-plans flous » du hero à partir de la photo (design-v2/photos-source/hero.png) :
 *   - hero-avant-haut-gauche : le feuillage de l'olivier, agrandi et flou, collé au coin supérieur gauche ;
 *   - hero-avant-bas-droite  : la lavande, agrandie et floue, collée au coin inférieur droit.
 *
 * Posés dans le cadre de la photo (ils bougent avec elle, jamais indépendamment), ils donnent une
 * profondeur de champ discrète : une branche légèrement floue devant l'objectif. Flou volontairement
 * modéré : les formes des feuilles restent lisibles. Chaque image est découpée par un voile radial :
 * opaque dans le coin, transparente vers le centre. Pas de segmentation de la photo, donc aucun
 * contour à retoucher.
 *
 * Usage : npm run assets:profondeur   (arrêter `npm run dev` avant, sous Windows)
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(root, "design-v2/photos-source/hero.png");
const OUT = path.join(root, "public/img/photos");

const WIDTH = 1000;
const HEIGHT = 800;

/**
 * `crop` : zone de la photo d'origine (1672 x 941) à agrandir, en pixels.
 * `anchor` : coin où se colle l'avant-plan ; sert à orienter le voile radial.
 * `blur` : flou en pixels de l'image finale ; `dim` : assombrissement.
 */
const PLANES = [
  {
    name: "hero-avant-haut-gauche",
    crop: { left: 0, top: 0, width: 560, height: 448 },
    anchor: { x: 0, y: 0 },
    blur: 6,
    dim: 0.92,
    saturation: 1.1,
  },
  {
    name: "hero-avant-bas-droite",
    crop: { left: 1032, top: 700, width: 640, height: 241 },
    anchor: { x: 1, y: 1 },
    blur: 5,
    dim: 0.94,
    saturation: 1.12,
  },
];

for (const plane of PLANES) {
  // 1. Zone agrandie et floue. Le fond est étendu par réflexion pour éviter un halo sur les bords.
  const enlarged = await sharp(SOURCE)
    .extract(plane.crop)
    .resize({ width: WIDTH, height: HEIGHT, fit: "cover" })
    .blur(plane.blur)
    .modulate({ brightness: plane.dim, saturation: plane.saturation })
    .ensureAlpha()
    .png()
    .toBuffer();

  // 2. Voile radial centré sur le coin d'ancrage : opaque dans le coin, transparent plus loin.
  const cx = plane.anchor.x * WIDTH;
  const cy = plane.anchor.y * HEIGHT;
  const radius = Math.hypot(WIDTH, HEIGHT) * 0.82;
  const mask = Buffer.from(
    `<svg width="${WIDTH}" height="${HEIGHT}"><defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${radius}">` +
      `<stop offset="0" stop-color="#fff" stop-opacity="1"/>` +
      `<stop offset=".28" stop-color="#fff" stop-opacity=".9"/>` +
      `<stop offset=".55" stop-color="#fff" stop-opacity=".3"/>` +
      `<stop offset="1" stop-color="#fff" stop-opacity="0"/>` +
      `</radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
  );

  const image = sharp(enlarged).composite([{ input: mask, blend: "dest-in" }]);
  await image
    .clone()
    .webp({ quality: 82, alphaQuality: 90, effort: 6 })
    .toFile(path.join(OUT, `${plane.name}.webp`));
  await image
    .clone()
    .avif({ quality: 60, effort: 6 })
    .toFile(path.join(OUT, `${plane.name}.avif`));
  console.log(`${plane.name} : ${WIDTH} x ${HEIGHT}`);
}
