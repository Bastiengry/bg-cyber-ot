jest.mock('expo-router', () => ({
  router: { push: jest.fn(), dismissTo: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: jest.fn(() => ({})),
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import { act, createElement as h } from 'react';
import type { ReactTestRenderer } from 'react-test-renderer';
import Cours from '@/app/(tabs)/(cours)/cours';
import ExamScreen from '@/app/(tabs)/(cours)/examen/[id]';
import { COURSE_MODULES } from '@/data/courses';
import { EXAM_ONLY_QUESTIONS, EXAM_QUESTIONS, EXAMS } from '@/data/exams';
import { drawExam, examScoreKey, examSize, formatRemaining, gradeExam } from '@/lib/exam';
import { computeTotals, EMPTY_PROGRESS, ProgressProvider, STORAGE_KEY } from '@/lib/progress';
import { buttonLabel, pressablesOf, renderUI } from './helpers/render';
import { flush, press, pressableWithText, screenText } from './integration/helpers';

const exam = EXAMS[0];
const size = examSize(exam);

describe.each(EXAMS.map((e) => [e.id, e] as const))('Sujet « %s »', (_id, e) => {
  it('dispose d’assez de questions dans chaque thème, sur des modules existants', () => {
    const ids = new Set(COURSE_MODULES.map((m) => m.id));
    for (const t of e.themes) {
      expect(t.modules.filter((m) => !ids.has(m))).toEqual([]);
      // Un surplus est nécessaire pour que deux sujets diffèrent.
      expect(EXAM_QUESTIONS.filter((q) => t.modules.includes(q.moduleId)).length).toBeGreaterThan(t.count);
    }
  });

  it('respecte la répartition, sans doublon, avec toutes les options affichées', () => {
    const drawn = drawExam(e);
    expect(drawn).toHaveLength(examSize(e));
    expect(new Set(drawn.map((d) => d.question.id)).size).toBe(drawn.length);
    for (const t of e.themes) expect(drawn.filter((d) => d.theme === t.title)).toHaveLength(t.count);
    for (const d of drawn) expect([...d.order].sort()).toEqual(d.question.options.map((_, i) => i));
  });

  it('atteint l’objectif exactement au seuil, pas une question avant', () => {
    const drawn = drawExam(e);
    const needed = Math.ceil(e.passRatio * drawn.length);
    const withCorrect = (n: number) => gradeExam(e, drawn, drawn.map((d, i) => (i < n ? d.question.answerIndex : null)));
    expect(withCorrect(needed).passed).toBe(true);
    expect(withCorrect(needed - 1).passed).toBe(false);
  });
});

describe('Banque et correction', () => {
  it('le format GICSP suit celui annoncé : 82 questions, 3 h, 71 %', () => {
    const gicsp = EXAMS.find((e) => e.id === 'gicsp')!;
    expect([examSize(gicsp), gicsp.minutes, gicsp.passRatio]).toEqual([82, 180, 0.71]);
  });

  it('les questions réservées sont valides et uniques', () => {
    expect(new Set(EXAM_QUESTIONS.map((q) => q.id)).size).toBe(EXAM_QUESTIONS.length);
    expect(new Set(EXAM_QUESTIONS.map((q) => q.prompt)).size).toBe(EXAM_QUESTIONS.length);
    for (const q of EXAM_ONLY_QUESTIONS) {
      expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.answerIndex]).toBeDefined();
      expect(q.explanation.length).toBeGreaterThan(20);
    }
  });

  it('le score par thème isole le thème raté', () => {
    const drawn = drawExam(exam);
    const failed = exam.themes[1].title;
    const r = gradeExam(exam, drawn, drawn.map((d) => (d.theme === failed ? null : d.question.answerIndex)));
    expect(r.correct).toBe(size - exam.themes[1].count);
    for (const t of r.themes) expect(t.correct).toBe(t.title === failed ? 0 : t.total);
  });

  it('une copie vide ne réussit jamais', () => {
    expect(gradeExam(exam, [], []).passed).toBe(false);
  });

  it.each([[-5, '00:00'], [1, '00:01'], [59_000, '00:59'], [3_600_000, '1:00:00'], [10_747_000, '2:59:07']])('affiche %d ms comme %s', (ms, label) => {
    expect(formatRemaining(ms)).toBe(label);
  });

  it('un score d’examen ne compte pas comme un quiz de module', () => {
    const state = { ...EMPTY_PROGRESS, quizScores: { [examScoreKey(exam.id)]: { correct: size, total: size } } };
    expect(computeTotals(state)).toEqual(computeTotals(EMPTY_PROGRESS));
  });
});

describe('Écran Examen', () => {
  const byPrompt = new Map(EXAM_QUESTIONS.map((q) => [q.prompt, q]));

  async function open(id = exam.id) {
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id });
    const tree = renderUI(h(ProgressProvider, null, h(ExamScreen)));
    await flush();
    return tree;
  }
  const button = (tree: ReactTestRenderer, label: string) => {
    const found = pressablesOf(tree).find((p) => buttonLabel(p) === label);
    if (!found) throw new Error(`Bouton « ${label} » introuvable`);
    return found;
  };
  /** Question affichée, retrouvée par son énoncé. */
  const current = (tree: ReactTestRenderer) => {
    const text = screenText(tree);
    return [...byPrompt.values()].find((q) => text.includes(q.prompt))!;
  };
  const answer = async (tree: ReactTestRenderer, right: boolean) => {
    const q = current(tree);
    await press(button(tree, q.options[right ? q.answerIndex : (q.answerIndex + 1) % q.options.length]));
  };
  const stored = async () => JSON.parse((await AsyncStorage.getItem(STORAGE_KEY)) ?? '{}').quizScores?.[examScoreKey(exam.id)];

  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.useFakeTimers();
  });
  afterEach(() => jest.useRealTimers());

  it('signale un examen inconnu', async () => {
    expect(screenText(await open('inconnu'))).toContain('Examen introuvable');
  });

  it('un sans-faute enregistre le score, sans corrigé avant la fin', async () => {
    const tree = await open();
    expect(screenText(tree)).toContain(`${size} questions en ${exam.minutes} minutes`);
    await press(button(tree, 'Commencer l’examen'));
    for (let i = 0; i < size; i++) {
      expect(screenText(tree)).toContain(`QUESTION ${i + 1} / ${size}`);
      const { explanation } = current(tree);
      await answer(tree, true);
      expect(screenText(tree)).not.toContain(explanation);
      if (i + 1 < size) await press(button(tree, 'Suivante'));
    }
    expect(button(tree, 'Suivante').props.disabled).toBe(true);
    await press(button(tree, 'Terminer l’examen'));
    expect(screenText(tree)).toContain('Toutes les questions ont une réponse');
    await press(button(tree, 'Rendre ma copie'));
    expect(screenText(tree)).toContain('Objectif atteint');
    expect(screenText(tree)).not.toContain('À REVOIR');
    expect(await stored()).toEqual({ correct: size, total: size });
  });

  it('permet de corriger une réponse et de retrouver les questions sautées', async () => {
    const tree = await open();
    await press(button(tree, 'Commencer l’examen'));
    await press(button(tree, 'Suivante'));
    await answer(tree, false);
    await answer(tree, true);
    await press(button(tree, `Aller à une question sans réponse (${size - 1})`));
    expect(screenText(tree)).toContain(`QUESTION 3 / ${size}`);
    await press(button(tree, 'Précédente'));
    await press(button(tree, 'Terminer l’examen'));
    expect(screenText(tree)).toContain(`Questions sans réponse : ${size - 1}`);
    await press(button(tree, 'Rendre ma copie'));
    expect(screenText(tree)).toContain(`1/${size}`);
    expect(screenText(tree)).toContain(`À REVOIR (${size - 1})`);
    expect(screenText(tree)).toContain('✘ Sans réponse');
  });

  it('rend la copie à la fin du temps avec les dernières réponses', async () => {
    const tree = await open();
    await press(button(tree, 'Commencer l’examen'));
    await act(async () => jest.advanceTimersByTime(1000));
    expect(screenText(tree)).toContain('59:59');
    await answer(tree, true);
    await act(async () => jest.advanceTimersByTime((exam.minutes * 60 - 2) * 1000));
    expect(screenText(tree)).toContain('00:01');
    await act(async () => jest.advanceTimersByTime(1000));
    expect(screenText(tree)).toContain('SCORE PAR THÈME');
    expect(await stored()).toEqual({ correct: 1, total: size });
  });

  it('« Nouveau sujet » repart à zéro et garde le meilleur score', async () => {
    const tree = await open();
    await press(button(tree, 'Commencer l’examen'));
    await answer(tree, true);
    await press(button(tree, 'Terminer l’examen'));
    await press(button(tree, 'Rendre ma copie'));
    await press(button(tree, 'Nouveau sujet'));
    expect(screenText(tree)).toContain(`QUESTION 1 / ${size}`);
    expect(screenText(tree)).toContain(`sans réponse (${size})`);
    await press(button(tree, 'Terminer l’examen'));
    await press(button(tree, 'Rendre ma copie'));
    expect(await stored()).toEqual({ correct: 1, total: size });
  });

  it('l’onglet Cours affiche les examens, le meilleur score et y mène', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ lessonsDone: [], labsDone: [], quizScores: { [examScoreKey(exam.id)]: { correct: 33, total: size } } }));
    const tree = renderUI(h(ProgressProvider, null, h(Cours)));
    await flush();
    for (const e of EXAMS) expect(screenText(tree)).toContain(e.title);
    expect(screenText(tree)).toContain(`33/${size}`);
    await press(pressableWithText(tree, exam.title));
    expect(router.push).toHaveBeenCalledWith({ pathname: '/examen/[id]', params: { id: exam.id } });
  });
});
