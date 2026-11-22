/**
 * Générateur pseudo-aléatoire déterministe (LCG de Park-Miller). Les décors générés (lavande,
 * poussières de lumière) sont ainsi identiques à chaque rendu : pas de décalage d'hydratation.
 */
export function seeded(seed: number): () => number {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}
