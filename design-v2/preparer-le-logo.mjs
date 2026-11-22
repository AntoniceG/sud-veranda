/**
 * Prépare le logo Sud Véranda à partir des deux PNG fournis par le client (design-v2/logo-source).
 *
 * Les sources sont des images pixellisées sur fond uni, pas du vrai vectoriel : le script
 * « détoure » donc l'encre (le fond devient transparent) et sépare le logo en calques empilables :
 *   - le texte (nom + signature), recolorié pour fond clair ou fond sombre ;
 *   - les trois arcs du soleil, un calque par arc, pour pouvoir les animer en CSS.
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

// Géométrie mesurée sur la source (1536 x 1024) : centre du soleil et rayons de séparation des arcs.
const SUN_CENTER = { x: 965, y: 364 };
const ARC_SPLIT = [186, 227];
// Cadre commun à tous les calques (ils s'empilent donc pixel pour pixel).
const CROP = { left: 171, top: 111, width: 1186, height: 731 };
const TAGLINE_FROM_Y = 760;

const COLORS = {
  clair: { wordmark: "#A94725", tagline: "#292D24", sun: "#E3A21F" },
  sombre: { wordmark: "#F8F3E9", tagline: "#D9CDB5", sun: "#E4B342" },
};

const hex = (value) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));

/** Lit la source et sépare l'encre en trois masques : texte, signature, arcs (indice 0, 1, 2). */
async function extractLayers() {
  const { data, info } = await sharp(SOURCE)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const bg = [data[0], data[1], data[2]];
  const wordmark = new Uint8Array(width * height);
  const tagline = new Uint8Array(width * height);
  const arcs = [0, 1, 2].map(() => new Uint8Array(width * height));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const i = p * 3;
      // L'encre (terracotta, jaune, brun) est sombre dans le bleu : c'est lui qui donne l'opacité.
      const alpha = Math.min(1, Math.max(0, (bg[2] - data[i + 2]) / (bg[2] - 12)));
      if (alpha < 0.02) continue;
      const a = Math.round(alpha * 255);
      const inkGreen = (data[i + 1] - (1 - alpha) * bg[1]) / alpha;
      if (inkGreen > 110) {
        const radius = Math.hypot(x - SUN_CENTER.x, y - SUN_CENTER.y);
        const ring = radius < ARC_SPLIT[0] ? 0 : radius < ARC_SPLIT[1] ? 1 : 2;
        arcs[ring][p] = a;
      } else if (y >= TAGLINE_FROM_Y) {
        tagline[p] = a;
      } else {
        wordmark[p] = a;
      }
    }
  }
  return { width, height, wordmark, tagline, arcs };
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
  const { width, height, wordmark, tagline, arcs } = await extractLayers();
  const sizes = [
    ["", 900],
    ["-sm", 360],
  ];

  const buffers = {};
  for (const [name, palette] of Object.entries(COLORS)) {
    const text = paint(width, height, [
      { mask: wordmark, color: palette.wordmark },
      { mask: tagline, color: palette.tagline },
    ]);
    await save(text, `${name}-texte`, sizes);
    buffers[`${name}-texte`] = await text.png().toBuffer();

    for (let ring = 0; ring < 3; ring++) {
      const arc = paint(width, height, [{ mask: arcs[ring], color: palette.sun }]);
      await save(arc, `${name}-soleil-${ring + 1}`, sizes);
      buffers[`${name}-soleil-${ring + 1}`] = await arc.png().toBuffer();
    }
  }

  // Logo complet (fond sombre) : sert aux e-mails (PNG, base64) et à l'image de partage.
  const darkLogoFull = await sharp(buffers["sombre-texte"])
    .composite([1, 2, 3].map((n) => ({ input: buffers[`sombre-soleil-${n}`], left: 0, top: 0 })))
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

  // Icônes : les trois arcs du soleil sur fond olive.
  const sunBox = { left: 717 - CROP.left - 10, top: 0, width: 492 + 20, height: 447 + 24 };
  const sunOnly = await sharp(buffers["sombre-soleil-1"])
    .composite([
      { input: buffers["sombre-soleil-2"], left: 0, top: 0 },
      { input: buffers["sombre-soleil-3"], left: 0, top: 0 },
    ])
    .png()
    .toBuffer();
  const icon = async (size, file, radius = 0) => {
    const mark = await sharp(sunOnly)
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
