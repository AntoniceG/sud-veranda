import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site.config";
import { AVIS, GOOGLE_RATING } from "./avis";
import { FAQ } from "./faq";
import { project, FRANCE_PATH } from "./france";
import { METHODE } from "./methode";
import { REALISATIONS, ROOMS } from "./realisations";
import { SAVOIR_FAIRE } from "./savoir-faire";
import { BUILD_SEQUENCE, PERGOLA_SEQUENCE, SCENE_WIDTHS, SEASONS_SCENE } from "./scenes";

describe("contenus", () => {
  it("n'a pas de doublon de photo de réalisation et chacune a un texte alternatif", () => {
    const slugs = REALISATIONS.map((item) => item.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const item of REALISATIONS) expect(item.alt.length).toBeGreaterThan(20);
  });

  it("range chaque photo dans une pièce connue, avec un titre qui ne cite aucun lieu", () => {
    const rooms = ROOMS.map((room) => room.id);
    for (const item of REALISATIONS) {
      expect(rooms).toContain(item.room);
      expect(item.title).not.toMatch(/Provence|Luberon|jardin|colline|bastide|piscine|bassin/i);
    }
  });

  it("a fabriqué les avant-plans flous du hero", () => {
    for (const slug of ["hero-flou-haut-gauche", "hero-flou-bas-droite", "hero-flou-bas-gauche"]) {
      for (const format of ["avif", "webp"]) {
        expect(existsSync(`public/img/photos/${slug}.${format}`)).toBe(true);
      }
    }
  });

  it("référence uniquement des photos préparées", () => {
    for (const step of METHODE) {
      expect(existsSync(`public/img/photos/${step.photo.slug}-960.webp`)).toBe(true);
    }
    for (const item of REALISATIONS) {
      for (const width of [480, 960, 1280]) {
        for (const format of ["avif", "webp"]) {
          expect(existsSync(`public/img/photos/${item.slug}-${width}.${format}`)).toBe(true);
        }
      }
    }
  });

  it("a des avis complets, à 4 ou 5 étoiles, et la note de la fiche Google", () => {
    expect(AVIS.length).toBeGreaterThan(0);
    expect(AVIS.length).toBeLessThanOrEqual(GOOGLE_RATING.count);
    for (const avis of AVIS) {
      expect(avis.note).toBeGreaterThanOrEqual(4);
      expect(avis.note).toBeLessThanOrEqual(5);
      expect(avis.auteur).not.toBe("");
      expect(avis.texte).not.toBe("");
      expect(avis.texte).not.toMatch(/vie\s*(&|et|and)?\s*v[ée]randa/i);
    }
    expect(GOOGLE_RATING.score).toBeLessThanOrEqual(5);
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

describe("pages de savoir-faire", () => {
  it("a un contenu pour chaque savoir-faire de la config", () => {
    expect(SAVOIR_FAIRE.map((page) => page.slug)).toEqual(
      siteConfig.services.map((service) => service.slug),
    );
  });

  it("n'utilise que des photos connues et préparées", () => {
    const known = REALISATIONS.map((item) => item.slug);
    for (const page of SAVOIR_FAIRE) {
      for (const slug of page.gallery.photos) expect(known).toContain(slug);
      for (const { photo } of [page.intro, ...page.methode]) {
        expect(existsSync(`public/img/photos/${photo.slug}-960.webp`)).toBe(true);
      }
    }
  });

  it("a fabriqué chaque image des mises en scène dans toutes ses largeurs", () => {
    const slugs = [
      ...SEASONS_SCENE.states,
      ...PERGOLA_SEQUENCE.steps,
      ...BUILD_SEQUENCE.steps,
      { slug: "carport" },
    ].map((state) => state.slug);
    for (const slug of slugs) {
      for (const width of SCENE_WIDTHS) {
        for (const format of ["avif", "webp"]) {
          expect(existsSync(`public/img/photos/${slug}-${width}.${format}`)).toBe(true);
        }
      }
    }
  });

  it("a quatre étapes et des questions complètes, sans prix chiffré", () => {
    for (const page of SAVOIR_FAIRE) {
      expect(page.methode).toHaveLength(4);
      for (const item of page.faq.items) {
        expect(item.question.endsWith("?")).toBe(true);
        expect(item.answer.length).toBeGreaterThan(40);
        expect(item.answer).not.toMatch(/\d\s*€|euros/i);
      }
    }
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
