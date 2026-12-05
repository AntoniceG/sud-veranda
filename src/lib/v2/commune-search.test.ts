import { describe, expect, it } from "vitest";
import { normalizeName, searchCommunes } from "./commune-search";
import { COMMUNES } from "./communes";
import { DEPARTEMENT_IMAGE, DEPARTEMENTS } from "./departements";

const names = (query: string) => searchCommunes(COMMUNES, query).map((commune) => commune.name);

describe("recherche de commune", () => {
  it("compare sans accents, majuscules, traits d'union ni abréviations", () => {
    expect(normalizeName("Saint-Raphaël")).toBe("saint raphael");
    expect(normalizeName("  St Raphael ")).toBe("saint raphael");
    expect(normalizeName("Ste-Maxime")).toBe("sainte maxime");
    expect(normalizeName("L'Isle-sur-la-Sorgue")).toBe("l isle sur la sorgue");
  });

  it("propose le nom exact d'abord, puis les débuts de nom et de mot", () => {
    expect(names("marseille")[0]).toBe("Marseille");
    expect(names("aix")[0]).toBe("Aix-en-Provence");
    expect(names("st raph")[0]).toBe("Saint-Raphaël");
    expect(names("seyne")).toContain("La Seyne-sur-Mer");
    expect(names("sainte maxime")[0]).toBe("Sainte-Maxime");
  });

  it("trouve une commune par son code postal", () => {
    expect(names("83700")).toContain("Saint-Raphaël");
    expect(names("13013")).toEqual(["Marseille"]);
  });

  it("ne propose rien hors de la zone ou pour une saisie vide", () => {
    expect(names("Lyon")).toEqual([]);
    expect(names("   ")).toEqual([]);
    expect(names("75001")).toEqual([]);
  });
});

describe("liste des communes", () => {
  it("couvre les trois départements, chaque commune posée sur sa carte", () => {
    for (const departement of DEPARTEMENTS) {
      expect(COMMUNES.filter((commune) => commune.dep === departement.code).length).toBeGreaterThan(
        100,
      );
    }
    for (const commune of COMMUNES) {
      expect(commune.x).toBeGreaterThanOrEqual(0);
      expect(commune.x).toBeLessThanOrEqual(DEPARTEMENT_IMAGE.width);
      expect(commune.y).toBeGreaterThanOrEqual(0);
      expect(commune.y).toBeLessThanOrEqual(DEPARTEMENT_IMAGE.height);
      expect(commune.postalCodes.length).toBeGreaterThan(0);
    }
  });

  it("place les villes pointées sur la carte près de leur point", () => {
    for (const departement of DEPARTEMENTS) {
      for (const city of departement.cities) {
        const commune = COMMUNES.find(
          (entry) => entry.name === city.name && entry.dep === departement.code,
        );
        expect(commune, city.name).toBeDefined();
        if (!commune) continue;
        expect(Math.hypot(commune.x - city.x, commune.y - city.y), city.name).toBeLessThan(60);
      }
    }
  });
});
