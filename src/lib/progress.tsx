import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { COURSE_MODULES } from '@/data/courses';
import { LABS } from '@/data/labs-registry';
import { QUIZ_QUESTIONS } from '@/data/quizzes';
import { TRIAGE_LOGS, ZONAGE_ITEMS } from '@/data/labs-data';

import { isPassed } from '@/lib/labs';

export { PASS_RATIO } from '@/lib/labs';

/** Clé AsyncStorage de la progression (changer de version = repartir de zéro). */
export const STORAGE_KEY = 'bg-cyber-ot-progress-v1';

/** Score d'un quiz ou d'un atelier noté. */
export type QuizScore = { correct: number; total: number };

/**
 * Progression persistée. `quizScores` contient le meilleur score par module
 * et, sous la clé {@link labScoreKey}, celui des ateliers notés.
 */
export type ProgressState = {
  lessonsDone: string[];
  quizScores: Record<string, QuizScore>;
  labsDone: string[];
};

/** Compteurs dérivés de l'état, affichés sur le tableau de bord. */
export type ProgressTotals = {
  lessonsTotal: number;
  lessonsDone: number;
  quizTotal: number;
  /** Quiz de module tentés au moins une fois. */
  quizDone: number;
  /** Quiz de module dont le meilleur score atteint PASS_RATIO. */
  quizPassed: number;
  /** Moyenne des meilleurs scores des quiz de module tentés (en %). */
  quizBestPct: number;
  labsTotal: number;
  labsDone: number;
  overallPct: number;
};

/** État initial (référence partagée : sert aussi à détecter « rien fait »). */
export const EMPTY_PROGRESS: ProgressState = { lessonsDone: [], quizScores: {}, labsDone: [] };

/** API exposée par {@link useProgress}. */
export type ProgressApi = {
  state: ProgressState;
  ready: boolean;
  markLessonDone: (lessonId: string) => void;
  isLessonDone: (lessonId: string) => boolean;
  saveQuizScore: (moduleId: string, score: QuizScore) => void;
  isQuizDone: (moduleId: string) => boolean;
  markLabDone: (labId: string) => void;
  isLabDone: (labId: string) => boolean;
  totals: ProgressTotals;
};

const ProgressContext = createContext<ProgressApi | null>(null);

/** Nombre d'ateliers du registre. */
export const LABS_TOTAL = LABS.length;

const LESSON_IDS = new Set(COURSE_MODULES.flatMap((m) => m.lessons.map((l) => l.id)));
const QUIZ_MODULE_IDS = new Set(QUIZ_QUESTIONS.map((q) => q.moduleId));
const LAB_IDS = new Set(LABS.map((l) => l.id));

/** Clé sous laquelle le score d'un atelier noté est rangé dans quizScores. */
export function labScoreKey(labId: string): string {
  return `lab-${labId}`;
}

/** Proportion de bonnes réponses dans [0, 1] ; 0 si `total` vaut 0. */
export function scoreRatio(score: QuizScore): number {
  return score.total > 0 ? score.correct / score.total : 0;
}

/** Vrai si le score existe et atteint le seuil de réussite (PASS_RATIO). */
export function isPassingScore(score: QuizScore | undefined): boolean {
  return score ? isPassed(score.correct, score.total) : false;
}

/**
 * Un nouveau score remplace l'ancien s'il est meilleur en proportion : comparer
 * les seuls `correct` serait faux dès que le nombre de questions évolue.
 */
export function isBetterScore(previous: QuizScore | undefined, next: QuizScore): boolean {
  if (!previous) return true;
  const prev = scoreRatio(previous);
  const cur = scoreRatio(next);
  return cur > prev || (cur === prev && next.total > previous.total);
}

/** Garde de type : score fini, positif, avec `correct <= total`. */
function isScore(v: unknown): v is QuizScore {
  if (typeof v !== 'object' || v === null) return false;
  const { correct, total } = v as Record<string, unknown>;
  return (
    typeof correct === 'number' &&
    typeof total === 'number' &&
    Number.isFinite(correct) &&
    Number.isFinite(total) &&
    correct >= 0 &&
    total >= 0 &&
    correct <= total
  );
}

/** Liste de chaînes dédoublonnée ; tout autre élément est ignoré. */
function stringList(v: unknown): string[] {
  return Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : [];
}

/** Valide un état relu depuis le stockage : toute donnée mal formée est ignorée. */
export function sanitizeProgress(raw: unknown): ProgressState {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return EMPTY_PROGRESS;
  const r = raw as Record<string, unknown>;
  const quizScores: Record<string, QuizScore> = {};
  if (typeof r.quizScores === 'object' && r.quizScores !== null && !Array.isArray(r.quizScores)) {
    for (const [k, v] of Object.entries(r.quizScores)) {
      if (isScore(v)) quizScores[k] = { correct: v.correct, total: v.total };
    }
  }
  return { lessonsDone: stringList(r.lessonsDone), quizScores, labsDone: stringList(r.labsDone) };
}

/**
 * Fusionne l'état persisté avec ce que l'utilisateur a fait avant la fin du
 * chargement : sans cela, une action rapide serait écrasée par la lecture.
 */
export function mergeProgress(a: ProgressState, b: ProgressState): ProgressState {
  const quizScores = { ...a.quizScores };
  for (const [k, v] of Object.entries(b.quizScores)) {
    if (isBetterScore(quizScores[k], v)) quizScores[k] = v;
  }
  return {
    lessonsDone: [...new Set([...a.lessonsDone, ...b.lessonsDone])],
    quizScores,
    labsDone: [...new Set([...a.labsDone, ...b.labsDone])],
  };
}

/**
 * Calcule les compteurs affichés. Seuls les identifiants connus du contenu
 * actuel sont comptés : les scores d'ateliers (`lab-*`) ne sont pas des quiz,
 * et une leçon supprimée du programme ne doit pas gonfler la progression.
 */
export function computeTotals(state: ProgressState): ProgressTotals {
  const lessonsTotal = LESSON_IDS.size;
  const quizTotal = QUIZ_MODULE_IDS.size;
  const lessonsDone = state.lessonsDone.filter((id) => LESSON_IDS.has(id)).length;
  const quizScores = Object.entries(state.quizScores)
    .filter(([id]) => QUIZ_MODULE_IDS.has(id))
    .map(([, s]) => s);
  const quizDone = quizScores.length;
  const quizPassed = quizScores.filter((s) => isPassingScore(s)).length;
  const quizBestPct = quizDone
    ? Math.round((quizScores.reduce((acc, s) => acc + scoreRatio(s), 0) / quizDone) * 100)
    : 0;
  const labsDone = state.labsDone.filter((id) => LAB_IDS.has(id)).length;
  // Un quiz échoué ne compte pas : 100 % signifie « programme validé ».
  const done = lessonsDone + quizPassed + labsDone;
  const overall = lessonsTotal + quizTotal + LABS_TOTAL;
  return {
    lessonsTotal,
    lessonsDone,
    quizTotal,
    quizDone,
    quizPassed,
    quizBestPct,
    labsTotal: LABS_TOTAL,
    labsDone,
    overallPct: overall ? Math.min(100, Math.round((done / overall) * 100)) : 0,
  };
}

/** Écrit l'état dans le stockage ; un échec d'écriture est ignoré. */
function persist(state: ProgressState): void {
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
}

/**
 * Fournit la progression à l'application : relit l'état stocké au montage,
 * fusionne ce qui a été fait pendant la lecture, puis persiste chaque
 * changement.
 */
export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ProgressState>(EMPTY_PROGRESS);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => (raw ? sanitizeProgress(JSON.parse(raw)) : null))
      .catch(() => null)
      .then((stored) => {
        if (cancelled) return;
        loaded.current = true;
        setState((prev) => {
          // Rien n'a été fait avant la fin de la lecture : on reprend tel quel.
          if (prev === EMPTY_PROGRESS) return stored ?? prev;
          const merged = stored ? mergeProgress(stored, prev) : prev;
          persist(merged);
          return merged;
        });
        setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const update = useCallback((fn: (prev: ProgressState) => ProgressState) => {
    setState((prev) => {
      const next = fn(prev);
      // Avant la fin du chargement, on n'écrit pas : la fusion s'en chargera
      // (sinon on écraserait la progression stockée par un état partiel).
      if (next !== prev && loaded.current) persist(next);
      return next;
    });
  }, []);

  const markLessonDone = useCallback(
    (lessonId: string) =>
      update((prev) =>
        prev.lessonsDone.includes(lessonId) ? prev : { ...prev, lessonsDone: [...prev.lessonsDone, lessonId] },
      ),
    [update],
  );

  const saveQuizScore = useCallback(
    (moduleId: string, score: QuizScore) =>
      update((prev) =>
        isBetterScore(prev.quizScores[moduleId], score)
          ? { ...prev, quizScores: { ...prev.quizScores, [moduleId]: score } }
          : prev,
      ),
    [update],
  );

  const markLabDone = useCallback(
    (labId: string) =>
      update((prev) => (prev.labsDone.includes(labId) ? prev : { ...prev, labsDone: [...prev.labsDone, labId] })),
    [update],
  );

  const totals = useMemo(() => computeTotals(state), [state]);

  const api: ProgressApi = useMemo(
    () => ({
      state,
      ready,
      markLessonDone,
      isLessonDone: (id: string) => state.lessonsDone.includes(id),
      saveQuizScore,
      isQuizDone: (id: string) => Boolean(state.quizScores[id]),
      markLabDone,
      isLabDone: (id: string) => state.labsDone.includes(id),
      totals,
    }),
    [state, ready, markLessonDone, saveQuizScore, markLabDone, totals],
  );

  return <ProgressContext.Provider value={api}>{children}</ProgressContext.Provider>;
}

/**
 * Accès à la progression depuis un composant.
 *
 * @throws Error si appelé hors d'un {@link ProgressProvider}.
 */
export function useProgress(): ProgressApi {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider');
  return ctx;
}

/** Nombre de journaux de l'atelier de triage. */
export const TRIAGE_TOTAL = TRIAGE_LOGS.length;
/** Nombre d'actifs de l'atelier de zonage. */
export const ZONAGE_TOTAL = ZONAGE_ITEMS.length;
