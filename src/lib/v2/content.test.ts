import { describe, expect, it } from "vitest";
import { FAQ } from "./faq";
import { project, FRANCE_PATH } from "./france";
import { METHODE } from "./methode";
import { REALISATIONS } from "./realisations";

describe("contenus", () => {
  it("n'a pas de doublon d'identifiant de réalisation", () => {
    const ids = REALISATIONS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("a des questions et des étapes complètes", () => {
    expect(FAQ.length).toBeGreaterThanOrEqual(5);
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
