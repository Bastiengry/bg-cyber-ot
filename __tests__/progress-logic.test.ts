import { COURSE_MODULES } from '@/data/courses';
import { LABS } from '@/data/labs-registry';
import { QUIZ_QUESTIONS } from '@/data/quizzes';
import { isPassed, PASS_RATIO } from '@/lib/labs';
import {
  computeTotals,
  EMPTY_PROGRESS,
  isBetterScore,
  isPassingScore,
  labScoreKey,
  mergeProgress,
  sanitizeProgress,
  scoreRatio,
  type ProgressState,
} from '@/lib/progress';

const ALL_LESSONS = COURSE_MODULES.flatMap((m) => m.lessons.map((l) => l.id));
const QUIZ_MODULES = [...new Set(QUIZ_QUESTIONS.map((q) => q.moduleId))];

function state(partial: Partial<ProgressState>): ProgressState {
  return { ...EMPTY_PROGRESS, ...partial };
}

describe('isPassed / PASS_RATIO', () => {
  it('le seuil est de 80 %', () => {
    expect(PASS_RATIO).toBe(0.8);
    expect(isPassed(4, 5)).toBe(true);
    expect(isPassed(3, 5)).toBe(false);
    expect(isPassed(10, 12)).toBe(true);
    expect(isPassed(9, 12)).toBe(false);
  });

  it('un total nul n’est jamais une réussite', () => {
    expect(isPassed(0, 0)).toBe(false);
  });
});

describe('scores', () => {
  it('scoreRatio gère le total nul', () => {
    expect(scoreRatio({ correct: 3, total: 4 })).toBe(0.75);
    expect(scoreRatio({ correct: 0, total: 0 })).toBe(0);
  });

  it('isPassingScore accepte undefined', () => {
    expect(isPassingScore(undefined)).toBe(false);
    expect(isPassingScore({ correct: 5, total: 5 })).toBe(true);
  });

  it('labScoreKey préfixe l’identifiant de l’atelier', () => {
    expect(labScoreKey('triage')).toBe('lab-triage');
  });

  it('isBetterScore compare les proportions, pas les bonnes réponses brutes', () => {
    expect(isBetterScore(undefined, { correct: 0, total: 5 })).toBe(true);
    expect(isBetterScore({ correct: 3, total: 5 }, { correct: 4, total: 5 })).toBe(true);
    expect(isBetterScore({ correct: 4, total: 5 }, { correct: 4, total: 5 })).toBe(false);
    // 5/5 (100 %) ne doit pas être remplacé par 5/8 (62 %) après ajout de questions
    expect(isBetterScore({ correct: 5, total: 5 }, { correct: 5, total: 8 })).toBe(false);
    // 4/5 (80 %) est battu par 4/4 (100 %) bien qu’il ait autant de bonnes réponses
    expect(isBetterScore({ correct: 4, total: 5 }, { correct: 4, total: 4 })).toBe(true);
    // à proportion égale, le questionnaire le plus complet l’emporte
    expect(isBetterScore({ correct: 4, total: 5 }, { correct: 8, total: 10 })).toBe(true);
  });
});

describe('sanitizeProgress', () => {
  it('rejette les valeurs non objet', () => {
    expect(sanitizeProgress(null)).toEqual(EMPTY_PROGRESS);
    expect(sanitizeProgress('texte')).toEqual(EMPTY_PROGRESS);
    expect(sanitizeProgress([1, 2])).toEqual(EMPTY_PROGRESS);
    expect(sanitizeProgress(42)).toEqual(EMPTY_PROGRESS);
  });

  it('complète les champs manquants', () => {
    expect(sanitizeProgress({})).toEqual(EMPTY_PROGRESS);
    expect(sanitizeProgress({ labsDone: ['pivot'] })).toEqual(state({ labsDone: ['pivot'] }));
  });

  it('filtre les éléments non textuels et dédoublonne', () => {
    const out = sanitizeProgress({ lessonsDone: ['a', 1, 'a', null, 'b'], labsDone: 'pivot' });
    expect(out.lessonsDone).toEqual(['a', 'b']);
    expect(out.labsDone).toEqual([]);
  });

  it('ne garde que les scores cohérents', () => {
    const out = sanitizeProgress({
      quizScores: {
        ok: { correct: 3, total: 5, extra: true },
        negatif: { correct: -1, total: 5 },
        trop: { correct: 6, total: 5 },
        texte: { correct: '3', total: 5 },
        nan: { correct: NaN, total: 5 },
        nul: null,
      },
    });
    expect(out.quizScores).toEqual({ ok: { correct: 3, total: 5 } });
  });

  it('ignore un quizScores qui n’est pas un objet', () => {
    expect(sanitizeProgress({ quizScores: [1] }).quizScores).toEqual({});
  });
});

describe('mergeProgress', () => {
  it('unit leçons et ateliers sans doublon et garde le meilleur score', () => {
    const stored = state({
      lessonsDone: ['a', 'b'],
      labsDone: ['pivot'],
      quizScores: { m1: { correct: 5, total: 5 }, m2: { correct: 1, total: 5 } },
    });
    const live = state({
      lessonsDone: ['b', 'c'],
      labsDone: ['pivot', 'opcua'],
      quizScores: { m1: { correct: 2, total: 5 }, m2: { correct: 4, total: 5 }, m3: { correct: 3, total: 5 } },
    });
    expect(mergeProgress(stored, live)).toEqual({
      lessonsDone: ['a', 'b', 'c'],
      labsDone: ['pivot', 'opcua'],
      quizScores: {
        m1: { correct: 5, total: 5 },
        m2: { correct: 4, total: 5 },
        m3: { correct: 3, total: 5 },
      },
    });
  });
});

describe('computeTotals', () => {
  it('état vide : tout à zéro sauf les totaux', () => {
    const t = computeTotals(EMPTY_PROGRESS);
    expect(t.lessonsDone).toBe(0);
    expect(t.quizDone).toBe(0);
    expect(t.quizPassed).toBe(0);
    expect(t.labsDone).toBe(0);
    expect(t.overallPct).toBe(0);
    expect(t.lessonsTotal).toBe(ALL_LESSONS.length);
    expect(t.quizTotal).toBe(QUIZ_MODULES.length);
    expect(t.labsTotal).toBe(LABS.length);
  });

  it('les scores d’ateliers (lab-*) ne sont pas comptés comme des quiz', () => {
    const t = computeTotals(
      state({ quizScores: { [labScoreKey('triage')]: { correct: 12, total: 12 } }, labsDone: ['triage'] }),
    );
    expect(t.quizDone).toBe(0);
    expect(t.quizBestPct).toBe(0);
    expect(t.labsDone).toBe(1);
  });

  it('tout terminé : 100 % exactement, jamais au-delà (même avec des scores d’ateliers)', () => {
    const quizScores: ProgressState['quizScores'] = {};
    QUIZ_MODULES.forEach((m) => (quizScores[m] = { correct: 5, total: 5 }));
    LABS.forEach((l) => (quizScores[labScoreKey(l.id)] = { correct: 1, total: 1 }));
    const t = computeTotals({ lessonsDone: ALL_LESSONS, quizScores, labsDone: LABS.map((l) => l.id) });
    expect(t.overallPct).toBe(100);
    expect(t.quizDone).toBe(t.quizTotal);
    expect(t.quizPassed).toBe(t.quizTotal);
    expect(t.quizBestPct).toBe(100);
  });

  it('ignore les identifiants obsolètes (leçon, quiz ou atelier retirés du programme)', () => {
    const t = computeTotals(
      state({
        lessonsDone: [ALL_LESSONS[0], 'lecon-supprimee'],
        quizScores: { 'module-supprime': { correct: 5, total: 5 } },
        labsDone: ['atelier-supprime'],
      }),
    );
    expect(t.lessonsDone).toBe(1);
    expect(t.quizDone).toBe(0);
    expect(t.labsDone).toBe(0);
  });

  it('distingue quiz tentés et quiz réussis (≥ 80 %)', () => {
    const [m1, m2] = QUIZ_MODULES;
    const t = computeTotals(
      state({ quizScores: { [m1]: { correct: 5, total: 5 }, [m2]: { correct: 2, total: 5 } } }),
    );
    expect(t.quizDone).toBe(2);
    expect(t.quizPassed).toBe(1);
    expect(t.quizBestPct).toBe(70);
  });
});
