/**
 * Fabrique les voiles de « profondeur de champ » du hero à partir de la photo
 * (design-v2/photos-source/hero.png) :
 *   - hero-flou-haut-gauche : le feuillage de l'olivier, bien flou, côté coin supérieur gauche ;
 *   - hero-flou-bas-droite  : la lavande, bien floue, côté coin inférieur droit ;
 *   - hero-flou-bas-gauche  : le sol du premier plan, flou, côté coin inférieur gauche.
 *
 * Chaque voile fait la taille exacte de la photo (1672 x 941) : c'est la photo elle-même, floutée sur
 * place, visible seulement près de son coin (voile radial elliptique) et JAMAIS sur la véranda (un
 * polygone la protège, élargi puis adouci). Posés dans le cadre de la photo, ils la suivent au
 * défilement. Pas de segmentation de l'image : un voile de flou et un masque, donc aucun contour à
 * retoucher.
 *
 * Si la photo change, recalculer VERANDA (repères en % : voir `node design-v2/grille-reperage.mjs`).
 *
 * Le navigateur garde les images /img/ une semaine : si le contenu change, CHANGER les noms de fichier
 * (déjà fait : hero-avant-… puis hero-voile-… puis hero-flou-…) et ceux de `FOREGROUNDS` dans
 * hero-photo.tsx.
 *
 * Usage : npm run assets:profondeur   (arrêter `npm run dev` avant, sous Windows)
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(root, "design-v2/photos-source/hero.png");
const OUT = path.join(root, "public/img/photos");

const W = 1672;
const H = 941;
const k = W / 1400; // repères relevés sur une grille de 1400 px de large

/** Contour de la véranda (toit, parois vitrées, soubassement) en pixels de la photo. */
const VERANDA = [
  [296, 270],
  [590, 214],
  [893, 138],
  [1196, 322],
  [1198, 632],
  [1010, 640],
  [815, 692],
  [490, 692],
  [298, 612],
].map(([x, y]) => [x * k, y * k]);

/** Marge ajoutée autour de la véranda (le flou ne doit pas la frôler) et douceur du bord, en pixels. */
const GUARD = 30;
const FEATHER = 13;

/**
 * `ellipse` : rayons horizontal et vertical du voile (en pixels), centré sur le coin d'ancrage.
 * `blur` : flou en pixels de la photo ; `dim` : assombrissement léger de l'avant-plan.
 */
const PLANES = [
  {
    name: "hero-flou-haut-gauche",
    corner: [0, 0],
    ellipse: [1180, 780],
    blur: 12,
    dim: 0.93,
    saturation: 1.08,
  },
  {
    name: "hero-flou-bas-droite",
    corner: [W, H],
    ellipse: [1000, 560],
    blur: 12,
    dim: 0.95,
    saturation: 1.1,
  },
  {
    name: "hero-flou-bas-gauche",
    corner: [0, H],
    ellipse: [760, 340],
    blur: 11,
    dim: 0.95,
    saturation: 1.06,
  },
];

const raw = async (input) =>
  input
    .raw()
    .toBuffer({ resolveWithObject: true })
    .then(({ data }) => data);

// Masque de protection de la véranda : polygone élargi, adouci (1 = protégé).
const polygon = VERANDA.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
const guard = await raw(
  sharp(
    Buffer.from(
      `<svg width="${W}" height="${H}"><rect width="100%" height="100%" fill="#000"/>` +
        `<polygon points="${polygon}" fill="#fff" stroke="#fff" stroke-width="${GUARD * 2}" stroke-linejoin="round"/></svg>`,
    ),
  )
    .blur(FEATHER)
    .greyscale(),
);

for (const plane of PLANES) {
  // Voile elliptique : opaque dans le coin, transparent plus loin.
  const [cx, cy] = plane.corner;
  const [rx, ry] = plane.ellipse;
  const corner = await raw(
    sharp(
      Buffer.from(
        `<svg width="${W}" height="${H}"><defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${cx} ${cy}) scale(${rx} ${ry})">` +
          `<stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#fff" stop-opacity=".95"/>` +
          `<stop offset=".72" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>` +
          `</radialGradient></defs><rect width="100%" height="100%" fill="#000"/><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
      ),
    ).greyscale(),
  );

  // La photo, floutée sur place.
  const blurred = await raw(
    sharp(SOURCE)
      .removeAlpha()
      .blur(plane.blur)
      .modulate({ brightness: plane.dim, saturation: plane.saturation }),
  );

  const rgba = Buffer.alloc(W * H * 4);
  for (let p = 0; p < W * H; p++) {
    const alpha = (corner[p] / 255) * (1 - guard[p] / 255);
    const o = p * 4;
    if (alpha < 0.004) continue;
    rgba[o] = blurred[p * 3];
    rgba[o + 1] = blurred[p * 3 + 1];
    rgba[o + 2] = blurred[p * 3 + 2];
    rgba[o + 3] = Math.round(alpha * 255);
  }

  const image = sharp(rgba, { raw: { width: W, height: H, channels: 4 } });
  await image
    .clone()
    .webp({ quality: 84, alphaQuality: 92, effort: 6 })
    .toFile(path.join(OUT, `${plane.name}.webp`));
  await image
    .clone()
    .avif({ quality: 62, effort: 6 })
    .toFile(path.join(OUT, `${plane.name}.avif`));
  console.log(`${plane.name} : ${W} x ${H}`);
}
