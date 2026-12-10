import { describe, expect, it } from "vitest";
import { siteConfig } from "./site.config";
import {
  defineSiteConfig,
  findTodos,
  isTodo,
  realValue,
  todo,
  type SiteConfigInput,
} from "./site.schema";

describe("todo()", () => {
  it("marque une donnée manquante et se reconnaît", () => {
    expect(isTodo(todo("SIRET"))).toBe(true);
    expect(isTodo("04 42 00 00 00")).toBe(false);
  });

  it("realValue masque les valeurs à compléter", () => {
    expect(realValue(todo("x"))).toBeNull();
    expect(realValue(undefined)).toBeNull();
    expect(realValue("ok")).toBe("ok");
  });
});

describe("findTodos()", () => {
  it("liste le chemin de chaque valeur à compléter", () => {
    expect(findTodos({ a: { b: todo("x"), c: "ok" }, d: [todo("y")] })).toEqual(["a.b", "d[0]"]);
  });
});

describe("site.config.ts", () => {
  it("passe la validation Zod et garde des couleurs de marque hexadécimales", () => {
    expect(siteConfig.brand.colors.terracotta).toBe("#A94725");
    expect(siteConfig.services.length).toBeGreaterThan(0);
  });

  it("contient bien les deux ateliers partenaires", () => {
    expect(siteConfig.suppliers.partners.map((partner) => partner.name)).toEqual([
      "Alu Glass",
      "Vérandas Leymarie",
    ]);
  });

  it("est complète pour la production", () => {
    const input = structuredClone(siteConfig) as SiteConfigInput;
    expect(() => defineSiteConfig(input, { production: true })).not.toThrow();
  });

  it("refuse la production tant qu'il reste des todo()", () => {
    const input = structuredClone(siteConfig) as SiteConfigInput;
    input.legal.siret = todo("SIRET");
    expect(() => defineSiteConfig(input, { production: false })).not.toThrow();
    expect(() => defineSiteConfig(input, { production: true })).toThrow(/legal\.siret/);
  });
});
