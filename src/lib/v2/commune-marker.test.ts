import { describe, expect, it } from "vitest";
import { markerSide } from "./commune-marker";
import { COMMUNES } from "./communes";
import { DEPARTEMENTS } from "./departements";

const sideOf = (name: string) => {
  const commune = COMMUNES.find((entry) => entry.name === name);
  const departement = DEPARTEMENTS.find((entry) => entry.code === commune?.dep);
  if (!commune || !departement) throw new Error(`${name} introuvable`);
  return markerSide(commune, departement.cities);
};

describe("nom de la commune trouvée sur la carte", () => {
  it("s'écrit à droite du point quand rien ne le gêne", () => {
    expect(markerSide({ name: "Test", x: 300, y: 500 }, [])).toBe("right");
  });

  it("ne cache pas le nom d'une ville voisine", () => {
    // Apt : à gauche, son nom recouvrirait « Cavaillon » et « L'Isle-sur-la-Sorgue ».
    expect(sideOf("Apt")).not.toBe("left");
  });

  it("ne sort pas de l'écran au bord droit de la carte du Var", () => {
    expect(sideOf("Sainte-Maxime")).not.toBe("right");
    expect(sideOf("Les Adrets-de-l’Estérel")).not.toBe("right");
  });
});
