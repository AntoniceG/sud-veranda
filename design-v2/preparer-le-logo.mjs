/**
 * Prépare le logo Sud Véranda à partir des deux PNG fournis par le client (design-v2/logo-source).
 *
 * Les sources sont des images pixellisées sur fond uni, pas du vrai vectoriel : le script
 * « détoure » donc l'encre (le fond devient transparent) et fabrique des calques empilables :
 *   - le texte (nom + signature), recolorié pour fond clair ou fond sombre ;
 *   - le soleil : le rond jaune de la signature des engagements (public/img/photos/engagements-soleil.webp,
 *     fabriqué par `npm run assets:photos`), posé derrière le texte à la place des trois arcs d'origine.
 *     Lancer `assets:photos` avant ce script si ce rond change.
 * Il fabrique aussi le logo d'e-mail (base64), les icônes du site et l'image de partage.
 *
 * Usage : npm run assets:logo   (arrêter `npm run dev` avant, sous Windows : verrouillage de fichiers)
 * À remplacer par du vrai vectoriel (SVG) dès que le client le fournit.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(root, "design-v2/logo-source/logo-clair.png");
const OUT = path.join(root, "public/img/logo");

// Géométrie mesurée sur la source (1536 x 1024) : centre du soleil d'origine (les arcs sont concentriques).
const SUN_CENTER = { x: 965, y: 364 };
// Cadre commun à tous les calques (ils s'empilent donc pixel pour pixel).
const CROP = { left: 171, top: 111, width: 1186, height: 731 };
const TAGLINE_FROM_Y = 760;

// Le rond jaune : même image que le « 10 » de la signature, centré sur le soleil d'origine. Son rayon
// (dans le cadre ci-dessus) le laisse dépasser au-dessus et à droite des lettres, comme le faisaient les arcs.
const SUN_DISC = {
  source: path.join(root, "public/img/photos/engagements-soleil.webp"),
  radius: 185,
  // Le disque occupe 155,6 px sur les 160 px de son image.
  boxRatio: 160 / 155.6,
};

const COLORS = {
  clair: { wordmark: "#A94725", tagline: "#292D24" },
  sombre: { wordmark: "#F8F3E9", tagline: "#D9CDB5" },
};

const hex = (value) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));

/** Lit la source et sépare l'encre en deux masques : texte et signature. L'encre jaune (les arcs d'origine) est écartée. */
async function extractLayers() {
  const { data, info } = await sharp(SOURCE)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const bg = [data[0], data[1], data[2]];
  const wordmark = new Uint8Array(width * height);
  const tagline = new Uint8Array(width * height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const i = p * 3;
      // L'encre (terracotta, jaune, brun) est sombre dans le bleu : c'est lui qui donne l'opacité.
      const alpha = Math.min(1, Math.max(0, (bg[2] - data[i + 2]) / (bg[2] - 12)));
      if (alpha < 0.02) continue;
      const a = Math.round(alpha * 255);
      const inkGreen = (data[i + 1] - (1 - alpha) * bg[1]) / alpha;
      if (inkGreen > 110) continue; // arcs jaunes d'origine : remplacés par le rond
      if (y >= TAGLINE_FROM_Y) tagline[p] = a;
      else wordmark[p] = a;
    }
  }
  return { width, height, wordmark, tagline };
}

/** Calque du soleil : le rond jaune, centré sur le soleil d'origine, dans le cadre commun (fond transparent). */
async function sunLayer() {
  const side = Math.round(SUN_DISC.radius * 2 * SUN_DISC.boxRatio);
  const disc = await sharp(SUN_DISC.source)
    .ensureAlpha()
    .resize({ width: side, height: side })
    .toBuffer();
  const left = Math.round(SUN_CENTER.x - CROP.left - side / 2);
  const top = Math.round(SUN_CENTER.y - CROP.top - side / 2);
  const layer = await sharp({
    create: { width: CROP.width, height: CROP.height, channels: 4, background: "#00000000" },
  })
    .composite([{ input: disc, left, top }])
    .png()
    .toBuffer();
  return { layer, box: { left, top, width: side, height: side } };
}

/** Fabrique une image RGBA (une couleur par masque) recadrée, avec fond transparent. */
function paint(width, height, layers) {
  const rgba = Buffer.alloc(width * height * 4);
  for (const { mask, color } of layers) {
    const [r, g, b] = hex(color);
    for (let p = 0; p < mask.length; p++) {
      const a = mask[p];
      if (!a) continue;
      const o = p * 4;
      rgba[o] = r;
      rgba[o + 1] = g;
      rgba[o + 2] = b;
      rgba[o + 3] = Math.max(rgba[o + 3], a);
    }
  }
  return sharp(rgba, { raw: { width, height, channels: 4 } }).extract(CROP);
}

async function save(image, file, widths) {
  for (const [suffix, w] of widths) {
    await image
      .clone()
      .resize({ width: w })
      .webp({ quality: 92, alphaQuality: 100, effort: 6 })
      .toFile(path.join(OUT, `${file}${suffix}.webp`));
  }
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const { width, height, wordmark, tagline } = await extractLayers();
  const sizes = [
    ["", 900],
    ["-sm", 360],
  ];

  // Le soleil est le même pour les deux variantes (fond clair ou sombre) : un seul calque.
  const { layer: sunPng, box: sunBox } = await sunLayer();
  await save(sharp(sunPng), "soleil", sizes);

  const buffers = {};
  for (const [name, palette] of Object.entries(COLORS)) {
    const text = paint(width, height, [
      { mask: wordmark, color: palette.wordmark },
      { mask: tagline, color: palette.tagline },
    ]);
    await save(text, `${name}-texte`, sizes);
    buffers[`${name}-texte`] = await text.png().toBuffer();
  }

  // Logo complet (fond sombre) : sert aux e-mails (PNG, base64) et à l'image de partage.
  // Le soleil est dessous : les lettres passent devant lui.
  // Une ombre douce (couleur du fond) sépare les lettres ivoire du disque jaune pâle.
  const shadow = await sharp(
    await paint(width, height, [
      { mask: wordmark, color: "#292D24" },
      { mask: tagline, color: "#292D24" },
    ])
      .png()
      .toBuffer(),
  )
    .blur(7)
    .linear([1, 1, 1, 0.6], [0, 0, 0, 0])
    .png()
    .toBuffer();
  const darkLogoFull = await sharp(sunPng)
    .composite([
      { input: shadow, left: 0, top: 0 },
      { input: buffers["sombre-texte"], left: 0, top: 0 },
    ])
    .png()
    .toBuffer();
  const darkLogo = (w) =>
    sharp(darkLogoFull).resize({ width: w }).png({ compressionLevel: 9 }).toBuffer();

  const emailLogo = await darkLogo(400);
  await writeFile(
    path.join(root, "src/lib/email/logo.ts"),
    `// Généré par design-v2/preparer-le-logo.mjs : ne pas modifier à la main.\n// Logo (PNG, texte clair, fond transparent) joint en ligne aux e-mails sur fond olive.\nexport const EMAIL_LOGO_BASE64 =\n  "${emailLogo.toString("base64")}";\n`,
  );

  // Image de partage 1200 x 630 : logo centré sur le fond olive.
  const shareLogo = await darkLogo(820);
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#292D24" } })
    .composite([{ input: shareLogo, gravity: "centre" }])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(path.join(root, "public/partage.jpg"));

  // Icônes : le soleil (rond jaune) sur fond olive.
  const icon = async (size, file, radius = 0) => {
    const mark = await sharp(sunPng)
      .extract(sunBox)
      .resize({ width: Math.round(size * 0.66), height: Math.round(size * 0.66), fit: "inside" })
      .toBuffer();
    const base = sharp({
      create: { width: size, height: size, channels: 4, background: "#292D24" },
    });
    const out = await base
      .composite([{ input: mark, gravity: "centre" }])
      .png()
      .toBuffer();
    if (radius === 0) return sharp(out).toFile(file);
    const mask = Buffer.from(
      `<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#fff"/></svg>`,
    );
    return sharp(out)
      .composite([{ input: mask, blend: "dest-in" }])
      .png()
      .toFile(file);
  };
  await icon(512, path.join(root, "src/app/icon.png"), 112);
  await icon(180, path.join(root, "src/app/apple-icon.png"));

  console.log(
    "Logo prêt : public/img/logo, src/app/icon.png, src/app/apple-icon.png, public/partage.jpg",
  );
}

await main();
