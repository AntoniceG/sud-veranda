/**
 * Prépare le logo Sud Véranda à partir des deux SVG fournis par le client
 * (public/img/logo/sud-veranda/logo-clair.svg et logo-sombre.svg).
 *
 * Ces SVG contiennent une grande image PNG (3480 x 850, près de 400 Ko chacun) : trop lourds pour l'en-tête.
 * Le script en extrait l'image, retire la marge transparente et fabrique :
 *   - logo-<variante>-<largeur>.webp : le logo du site (en-tête, pied de page), deux largeurs ;
 *   - logo-clair.png (1200 px) : le logo des données structurées (Google) ;
 *   - src/lib/email/logo.ts : le logo des e-mails (variante sombre, 400 px, base64) ;
 *   - public/partage.jpg : l'image de partage (1200 x 630, logo sur fond olive).
 * Les icônes du site (src/app/icon.png, apple-icon.png) ne changent pas.
 *
 * Usage : npm run assets:logo   (arrêter `npm run dev` avant, sous Windows : verrouillage de fichiers)
 * Si le logo change sous le même nom, changer aussi les noms des fichiers webp (cache navigateur).
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(root, "public/img/logo/sud-veranda");
const VARIANTS = ["clair", "sombre"];
/** Largeurs du logo du site : jusqu'à 13rem (208 px) d'affichage, écrans haute densité compris. */
const WIDTHS = [480, 960];
const OLIVE = "#292D24";

/** Image PNG contenue dans le SVG du client, sans sa marge transparente. */
async function extract(variant) {
  const svg = await readFile(path.join(DIR, `logo-${variant}.svg`), "utf8");
  const match = svg.match(/href="data:image\/png;base64,([^"]+)"/);
  if (!match) throw new Error(`logo-${variant}.svg : image PNG introuvable`);
  const png = Buffer.from(match[1], "base64");
  const { data, info } = await sharp(png).trim({ threshold: 0 }).png().toBuffer({
    resolveWithObject: true,
  });
  return { png: data, width: info.width, height: info.height };
}

async function main() {
  const logos = {};
  for (const variant of VARIANTS) {
    const logo = await extract(variant);
    logos[variant] = logo;
    for (const w of WIDTHS) {
      await sharp(logo.png)
        .resize({ width: w })
        .webp({ quality: 92, alphaQuality: 100, effort: 6 })
        .toFile(path.join(DIR, `logo-${variant}-${w}.webp`));
    }
    console.log(`logo-${variant} : ${logo.width} x ${logo.height} px, ${WIDTHS.join(", ")} px`);
  }

  await sharp(logos.clair.png)
    .resize({ width: 1200 })
    .png({ compressionLevel: 9 })
    .toFile(path.join(DIR, "logo-clair.png"));

  const dark = (w) =>
    sharp(logos.sombre.png).resize({ width: w }).png({ compressionLevel: 9 }).toBuffer();

  const emailLogo = await dark(400);
  await writeFile(
    path.join(root, "src/lib/email/logo.ts"),
    `// Généré par design-v2/preparer-le-logo.mjs : ne pas modifier à la main.\n// Logo (PNG, texte clair, fond transparent) joint en ligne aux e-mails sur fond olive.\nexport const EMAIL_LOGO_BASE64 =\n  "${emailLogo.toString("base64")}";\n`,
  );

  await sharp({ create: { width: 1200, height: 630, channels: 3, background: OLIVE } })
    .composite([{ input: await dark(900), gravity: "centre" }])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(path.join(root, "public/partage.jpg"));

  console.log("Logo prêt : public/img/logo/sud-veranda, src/lib/email/logo.ts, public/partage.jpg");
}

await main();
