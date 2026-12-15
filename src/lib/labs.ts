/** Résultat d'un atelier noté. */
export type LabResult = { correct: number; total: number };

/** Seuil de réussite commun aux quiz et aux ateliers notés (80 %). */
export const PASS_RATIO = 0.8;

/** Vrai si `correct / total` atteint le seuil de réussite. */
export function isPassed(correct: number, total: number): boolean {
  return total > 0 && correct / total >= PASS_RATIO;
}
