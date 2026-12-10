// Fabrique la texture de grain (public/img/grain.png) utilisée par `.sv-grain` dans site.css.
// Bruit gris pseudo-aléatoire (graine fixe : le fichier est reproductible), posé en fusion normale
// à faible opacité. Remplace l'ancien filtre SVG `feTurbulence` en `mix-blend-mode: soft-light`,
// qui obligeait le navigateur à recomposer toute la photo derrière à chaque image du défilement.
import sharp from "sharp";

const SIZE = 160;
let seed = 20240607;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};

const pixels = Buffer.alloc(SIZE * SIZE);
for (let i = 0; i < pixels.length; i++) {
  // Autour du gris moyen, avec quelques points clairs et sombres plus marqués.
  const v = 128 + (rand() + rand() + rand() - 1.5) * 150;
  pixels[i] = Math.max(0, Math.min(255, Math.round(v)));
}

await sharp(pixels, { raw: { width: SIZE, height: SIZE, channels: 1 } })
  .png({ compressionLevel: 9 })
  .toFile("public/img/grain.png");
console.log("public/img/grain.png écrit");
