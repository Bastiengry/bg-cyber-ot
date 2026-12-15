/**
 * Mélange de Fisher-Yates : renvoie une copie mélangée, le tableau source
 * n'est pas modifié.
 *
 * @param random - source d'aléa dans [0, 1) (injectable pour les tests).
 */
export function shuffle<T>(arr: readonly T[], random: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Ordre d'affichage mélangé des indices 0..n-1. */
export function shuffledIndices(n: number, random: () => number = Math.random): number[] {
  return shuffle(
    Array.from({ length: Math.max(0, n) }, (_, i) => i),
    random,
  );
}
