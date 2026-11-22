import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FAQ } from "./faq";
import { project, FRANCE_PATH } from "./france";
import { METHODE } from "./methode";
import { REALISATIONS } from "./realisations";

describe("contenus", () => {
  it("n'a pas de doublon de photo de réalisation et chacune a un texte alternatif", () => {
    const slugs = REALISATIONS.map((item) => item.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const item of REALISATIONS) expect(item.alt.length).toBeGreaterThan(20);
  });

  it("référence uniquement des photos préparées", () => {
    for (const item of REALISATIONS) {
      for (const width of [480, 960]) {
        for (const format of ["avif", "webp"]) {
          expect(existsSync(`public/img/photos/${item.slug}-${width}.${format}`)).toBe(true);
        }
      }
    }
  });

  it("a des questions et des étapes complètes", () => {
    expect(FAQ).toHaveLength(13);
    for (const item of FAQ) {
      expect(item.question.endsWith("?")).toBe(true);
      expect(item.answer.length).toBeGreaterThan(40);
    }
    expect(METHODE).toHaveLength(4);
  });
});

describe("carte de France", () => {
  it("place Marseille au sud-est de Paris", () => {
    const paris = project(2.35, 48.85);
    const marseille = project(5.37, 43.3);
    expect(marseille.y).toBeGreaterThan(paris.y);
    expect(marseille.x).toBeGreaterThan(paris.x);
  });

  it("produit un contour fermé", () => {
    expect(FRANCE_PATH.startsWith("M")).toBe(true);
    expect(FRANCE_PATH.endsWith("Z")).toBe(true);
  });
});
