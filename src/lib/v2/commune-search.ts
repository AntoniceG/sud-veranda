/** Commune de la zone d'intervention (liste fabriquée dans communes.ts). */
export interface Commune {
  name: string;
  dep: "84" | "13" | "83";
  postalCodes: readonly string[];
  /** Position de la mairie sur la carte en relief du département (pixels de l'image 1536 x 1024). */
  x: number;
  y: number;
  population: number;
}

/**
 * Forme de comparaison d'un nom ou d'une saisie : sans accents ni majuscules, traits d'union et
 * apostrophes changés en espaces, « st » et « ste » écrits en entier (« St Raphael » trouve
 * Saint-Raphaël).
 */
export function normalizeName(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\bste\b/g, "sainte")
    .replace(/\bst\b/g, "saint")
    .trim();
}

/**
 * Suggestions pour une saisie : par code postal si elle n'a que des chiffres, sinon par nom. Le nom
 * exact passe en premier, puis les noms qui commencent par la saisie, puis ceux dont un mot commence
 * par elle (« seyne » : La Seyne-sur-Mer), puis ceux qui la contiennent ; à égalité, la commune la plus
 * peuplée d'abord.
 */
export function searchCommunes(communes: readonly Commune[], query: string, limit = 6): Commune[] {
  const q = normalizeName(query);
  if (!q) return [];

  if (/^\d+$/.test(q)) {
    return communes
      .filter((commune) => commune.postalCodes.some((code) => code.startsWith(q)))
      .sort((a, b) => b.population - a.population)
      .slice(0, limit);
  }

  const scored: { commune: Commune; score: number }[] = [];
  for (const commune of communes) {
    const name = normalizeName(commune.name);
    let score: number;
    if (name === q) score = 0;
    else if (name.startsWith(q)) score = 1;
    else if (` ${name}`.includes(` ${q}`)) score = 2;
    else if (name.includes(q)) score = 3;
    else continue;
    scored.push({ commune, score });
  }
  return scored
    .sort((a, b) => a.score - b.score || b.commune.population - a.commune.population)
    .slice(0, limit)
    .map((entry) => entry.commune);
}
