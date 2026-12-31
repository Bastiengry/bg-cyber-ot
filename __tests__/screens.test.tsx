jest.mock('expo-router', () => ({
  router: { push: jest.fn(), dismissTo: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: jest.fn(() => ({})),
}));

jest.mock('expo-print', () => ({
  printToFileAsync: jest.fn(async () => ({ uri: '/mock/course.pdf' })),
}));

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
}));

jest.mock('expo-file-system', () => ({
  File: class {
    uri: string;
    write = jest.fn();
    constructor(_parent: unknown, name: string) {
      this.uri = '/mock/cache/' + name;
    }
  },
  Paths: { cache: '/mock/cache' },
}));

import { act, createElement as h, type ReactElement } from 'react';
import type { ReactTestInstance, ReactTestRenderer } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { COURSE_MODULES } from '@/data/courses';
import { LABS } from '@/data/labs-registry';
import { QUIZ_QUESTIONS } from '@/data/quizzes';
import { TRIAGE_LOGS } from '@/data/labs-data';
import { ProgressProvider, useProgress, type ProgressApi } from '@/lib/progress';
import Home from '@/app/(tabs)/index';
import Cours from '@/app/(tabs)/(cours)/cours';
import Ateliers from '@/app/(tabs)/(ateliers)/ateliers';
import QuizScreen from '@/app/(tabs)/(cours)/quiz/[id]';
import ModuleScreen from '@/app/(tabs)/(cours)/module/[id]';
import LabScreen from '@/app/(tabs)/(ateliers)/lab/[id]';
import { buttonLabel, pressablesOf, renderUI } from './helpers/render';

const mockedParams = useLocalSearchParams as jest.Mock;
const mockedPush = router.push as jest.Mock;
const mockedDismissTo = router.dismissTo as jest.Mock;

let progress: ProgressApi | null = null;
function Probe() {
  progress = useProgress();
  return null;
}

async function renderScreen(screen: ReactElement, params: Record<string, string> = {}) {
  mockedParams.mockReturnValue(params);
  const tree = renderUI(h(ProgressProvider, null, screen, h(Probe)));
  await act(async () => {
    await Promise.resolve();
  });
  return tree;
}

/** Texte concaténé d'une instance (tous ses descendants). */
function textContent(node: ReactTestInstance | string): string {
  if (typeof node === 'string') return node;
  return node.children.map(textContent).join('');
}

function screenText(tree: ReactTestRenderer): string {
  return textContent(tree.root);
}

function pressableWithText(tree: ReactTestRenderer, text: string): ReactTestInstance {
  const found = pressablesOf(tree).find((p) => textContent(p).includes(text));
  if (!found) throw new Error(`Aucun bouton contenant « ${text} »`);
  return found;
}

function press(p: ReactTestInstance) {
  return act(async () => {
    p.props.onPress?.();
  });
}

beforeEach(async () => {
  progress = null;
  await AsyncStorage.clear();
  mockedPush.mockClear();
  mockedDismissTo.mockClear();
  (Sharing.isAvailableAsync as jest.Mock).mockClear();
  (Print.printToFileAsync as jest.Mock).mockClear();
});

describe('Écran Quiz', () => {
  const MODULE = 'opc-ua';
  const questions = QUIZ_QUESTIONS.filter((q) => q.moduleId === MODULE);

  async function answerAll(tree: ReactTestRenderer, pickCorrect: boolean) {
    for (const q of questions) {
      const option = pickCorrect ? q.answerIndex : (q.answerIndex + 1) % q.options.length;
      const btn = pressablesOf(tree).find((p) => buttonLabel(p) === q.options[option]);
      expect(btn).toBeTruthy();
      await press(btn!);
      await press(pressableWithText(tree, 'Valider ma réponse'));
      await press(pressableWithText(tree, q === questions[questions.length - 1] ? 'Voir mon résultat' : 'Question suivante'));
    }
  }

  it('affiche « Quiz introuvable » pour un module inconnu', async () => {
    const tree = await renderScreen(h(QuizScreen), { id: 'inconnu' });
    expect(screenText(tree)).toContain('Quiz introuvable');
  });

  it('un sans-faute enregistre le score et mène aux ateliers via une route valide', async () => {
    const tree = await renderScreen(h(QuizScreen), { id: MODULE });
    expect(screenText(tree)).toContain(`QUESTION 1 / ${questions.length}`);
    await answerAll(tree, true);
    expect(screenText(tree)).toContain(`${questions.length}/${questions.length}`);
    expect(screenText(tree)).toContain('Validé');
    expect(progress!.state.quizScores[MODULE]).toEqual({ correct: questions.length, total: questions.length });
    expect(progress!.totals.quizPassed).toBe(1);

    await press(pressableWithText(tree, 'Atelier pratique'));
    // les groupes de routes « (tabs) » ne font pas partie de l'URL
    expect(mockedPush).toHaveBeenCalledWith('/ateliers');
  });

  it('un échec propose de revenir au module', async () => {
    const tree = await renderScreen(h(QuizScreen), { id: MODULE });
    await answerAll(tree, false);
    expect(screenText(tree)).toContain(`0/${questions.length}`);
    expect(screenText(tree)).toContain('objectif 80%');
    expect(progress!.totals.quizDone).toBe(1);
    expect(progress!.totals.quizPassed).toBe(0);
    await press(pressableWithText(tree, 'Retour au module'));
    expect(mockedDismissTo).toHaveBeenCalledWith({ pathname: '/module/[id]', params: { id: MODULE } });
  });

  it('la sélection est modifiable avant validation, et le double appui sur Valider compte une fois', async () => {
    const tree = await renderScreen(h(QuizScreen), { id: MODULE });
    const q = questions[0];
    const wrongIdx = (q.answerIndex + 1) % q.options.length;
    await press(pressablesOf(tree).find((p) => buttonLabel(p) === q.options[wrongIdx])!);
    // Change d’avis avant de valider : seule la dernière sélection compte.
    await press(pressablesOf(tree).find((p) => buttonLabel(p) === q.options[q.answerIndex])!);
    const validate = pressableWithText(tree, 'Valider ma réponse');
    // Double appui rapide : le même onPress s'exécute deux fois avant re-render.
    await act(async () => {
      validate.props.onPress?.();
      validate.props.onPress?.();
    });
    expect(screenText(tree)).toContain('Bonne réponse');
    for (let i = 1; i < questions.length; i++) {
      await press(pressableWithText(tree, 'Question suivante'));
      const qi = questions[i];
      await press(pressablesOf(tree).find((p) => buttonLabel(p) === qi.options[(qi.answerIndex + 1) % qi.options.length])!);
      await press(pressableWithText(tree, 'Valider ma réponse'));
    }
    await press(pressableWithText(tree, 'Voir mon résultat'));
    expect(progress!.state.quizScores[MODULE].correct).toBe(1);
  });

  it('« Valider ma réponse » est désactivé tant qu’aucune option n’est choisie', async () => {
    const tree = await renderScreen(h(QuizScreen), { id: MODULE });
    const validate = pressableWithText(tree, 'Valider ma réponse');
    expect(validate.props.accessibilityState?.disabled).toBe(true);
    await press(validate);
    expect(screenText(tree)).not.toContain('Bonne réponse');
  });

  it('« Refaire le quiz » repart de la première question', async () => {
    const tree = await renderScreen(h(QuizScreen), { id: MODULE });
    await answerAll(tree, false);
    await press(pressableWithText(tree, 'Refaire le quiz'));
    expect(screenText(tree)).toContain(`QUESTION 1 / ${questions.length}`);
  });

  it('un moins bon score ne remplace pas le meilleur', async () => {
    const tree = await renderScreen(h(QuizScreen), { id: MODULE });
    await answerAll(tree, true);
    await press(pressableWithText(tree, 'Refaire le quiz'));
    await answerAll(tree, false);
    expect(progress!.state.quizScores[MODULE].correct).toBe(questions.length);
  });
});

describe('Écran Module', () => {
  const mod = COURSE_MODULES.find((m) => m.id === 'opc-ua')!;

  it('affiche « Module introuvable » pour un identifiant inconnu', async () => {
    const tree = await renderScreen(h(ModuleScreen), { id: 'inconnu' });
    expect(screenText(tree)).toContain('Module introuvable');
  });

  it('marquer toutes les leçons met à jour la progression et l’appel au quiz', async () => {
    const tree = await renderScreen(h(ModuleScreen), { id: mod.id });
    expect(screenText(tree)).toContain(mod.title);
    expect(screenText(tree)).toContain('Terminez les leçons');
    for (let i = 0; i < mod.lessons.length; i++) {
      await press(pressableWithText(tree, 'Leçon lue et comprise'));
    }
    expect(pressablesOf(tree).some((p) => textContent(p).includes('Leçon lue et comprise'))).toBe(false);
    expect(screenText(tree)).toContain('Toutes les leçons sont lues');
    expect(progress!.totals.lessonsDone).toBe(mod.lessons.length);

    await press(pressableWithText(tree, 'Passer le quiz'));
    expect(mockedPush).toHaveBeenCalledWith({ pathname: '/quiz/[id]', params: { id: mod.id } });
  });

  it('exporte le module en PDF', async () => {
    const tree = await renderScreen(h(ModuleScreen), { id: mod.id });
    await press(pressableWithText(tree, 'Module en PDF'));
    expect(Print.printToFileAsync).toHaveBeenCalledTimes(1);
    const html = (Print.printToFileAsync as jest.Mock).mock.calls[0][0].html as string;
    expect(html).toContain(mod.lessons[0].title.slice(0, 10));
  });

  it('affiche l’erreur si le partage est indisponible', async () => {
    (Sharing.isAvailableAsync as jest.Mock).mockResolvedValueOnce(false);
    const tree = await renderScreen(h(ModuleScreen), { id: mod.id });
    await press(pressableWithText(tree, 'Module en Word'));
    expect(screenText(tree)).toContain("Le partage n'est pas disponible");
  });
});

describe('Écran Atelier', () => {
  it('affiche la liste des ateliers pour un identifiant inconnu', async () => {
    const tree = await renderScreen(h(LabScreen), { id: 'inconnu' });
    const text = screenText(tree);
    expect(text).toContain('Atelier introuvable');
    LABS.forEach((l) => expect(text).toContain(l.id));
  });

  it.each(LABS.map((l) => l.id))('l’atelier « %s » s’affiche', async (id) => {
    const tree = await renderScreen(h(LabScreen), { id });
    expect(screenText(tree)).not.toContain('Atelier introuvable');
  });

  it('un atelier noté enregistre l’atelier terminé et son score, sans toucher aux quiz', async () => {
    const tree = await renderScreen(h(LabScreen), { id: 'triage' });
    const verdicts = pressablesOf(tree).filter((p) => ['Normal', 'Suspect'].includes(buttonLabel(p) ?? ''));
    for (let i = 0; i < TRIAGE_LOGS.length; i++) {
      await press(verdicts[2 * i + (TRIAGE_LOGS[i].suspicious ? 1 : 0)]);
    }
    await press(pressableWithText(tree, 'Valider le triage'));
    expect(progress!.isLabDone('triage')).toBe(true);
    expect(progress!.state.quizScores['lab-triage']).toEqual({ correct: TRIAGE_LOGS.length, total: TRIAGE_LOGS.length });
    expect(progress!.totals.labsDone).toBe(1);
    expect(progress!.totals.quizDone).toBe(0);
  });

  it('un atelier scénarisé terminé est marqué une seule fois', async () => {
    const tree = await renderScreen(h(LabScreen), { id: 'pivot' });
    await press(pressableWithText(tree, 'Lancer le scénario'));
    // ordre des choix mélangé : à chaque étape, sélectionne un choix puis valide
    const done = () => screenText(tree).includes('Scénario réussi');
    const step = () => /Étape \d+ \/ \d+/.exec(screenText(tree))?.[0];
    const tried = new Set<string>();
    for (let guard = 0; guard < 20 && !done(); guard++) {
      const current = step();
      if (step() !== current) tried.clear();
      const choices = pressablesOf(tree).filter((p) => {
        const l = buttonLabel(p);
        return l !== undefined && l !== 'Valider mon choix';
      });
      const target = choices.find((p) => !tried.has(buttonLabel(p) ?? '')) ?? choices[0];
      if (!target) break;
      tried.add(buttonLabel(target) ?? '');
      await press(target);
      const validate = pressablesOf(tree).find((p) => buttonLabel(p) === 'Valider mon choix');
      if (!validate) break;
      await press(validate);
    }
    expect(screenText(tree)).toContain('Scénario réussi');
    expect(progress!.isLabDone('pivot')).toBe(true);
    expect(progress!.state.labsDone).toEqual(['pivot']);
  });
});

describe('Onglets', () => {
  it('Accueil : « Quiz réussis » ne compte que les quiz validés', async () => {
    const tree = await renderScreen(h(Home));
    await act(async () => {
      progress!.saveQuizScore('opc-ua', { correct: 1, total: 5 });
      progress!.saveQuizScore('modbus-tcp', { correct: 5, total: 5 });
      progress!.saveQuizScore('lab-triage', { correct: 12, total: 12 });
    });
    expect(screenText(tree)).toContain(`1/${progress!.totals.quizTotal}Quiz réussis`);
  });

  it('Accueil : « Continuer » ouvre le premier module non terminé', async () => {
    const tree = await renderScreen(h(Home));
    const first = COURSE_MODULES[0];
    await act(async () => {
      first.lessons.forEach((l) => progress!.markLessonDone(l.id));
    });
    await press(pressableWithText(tree, 'Continuer'));
    expect(mockedPush).toHaveBeenCalledWith({ pathname: '/module/[id]', params: { id: COURSE_MODULES[1].id } }, { withAnchor: true });
  });

  it('Accueil : ne liste plus tous les cours ni tous les ateliers (ils ont leur onglet)', async () => {
    const tree = await renderScreen(h(Home));
    const text = screenText(tree);
    expect(text).toContain(COURSE_MODULES[0].title);
    COURSE_MODULES.slice(1).forEach((m) => expect(text).not.toContain(m.title));
    expect(text).toContain(LABS[0].title);
    LABS.slice(1).forEach((l) => expect(text).not.toContain(l.title));
  });

  it('Accueil : propose le premier atelier non terminé', async () => {
    const tree = await renderScreen(h(Home));
    await act(async () => progress!.markLabDone(LABS[0].id));
    await press(pressableWithText(tree, `Prochain atelier : ${LABS[1].title}`));
    expect(mockedPush).toHaveBeenCalledWith({ pathname: '/lab/[id]', params: { id: LABS[1].id } }, { withAnchor: true });
  });

  it('Accueil : tous les ateliers terminés, plus aucun atelier proposé', async () => {
    const tree = await renderScreen(h(Home));
    await act(async () => LABS.forEach((l) => progress!.markLabDone(l.id)));
    expect(screenText(tree)).toContain('Tous les ateliers sont terminés');
    expect(screenText(tree)).not.toContain('Prochain atelier');
  });

  it('Cours : liste les modules et affiche le score de quiz', async () => {
    const tree = await renderScreen(h(Cours));
    await act(async () => {
      progress!.saveQuizScore(COURSE_MODULES[0].id, { correct: 4, total: 5 });
    });
    const text = screenText(tree);
    COURSE_MODULES.forEach((m) => expect(text).toContain(m.title));
    expect(text).toContain('quiz 4/5');
    await press(pressableWithText(tree, COURSE_MODULES[2].title));
    expect(mockedPush).toHaveBeenCalledWith({ pathname: '/module/[id]', params: { id: COURSE_MODULES[2].id } });
  });

  it('Cours : export complet et message d’erreur', async () => {
    const tree = await renderScreen(h(Cours));
    await press(pressableWithText(tree, 'PDF'));
    expect(Print.printToFileAsync).toHaveBeenCalledTimes(1);
    (Sharing.isAvailableAsync as jest.Mock).mockResolvedValueOnce(false);
    await press(pressableWithText(tree, 'Word (.doc)'));
    expect(screenText(tree)).toContain("Le partage n'est pas disponible");
  });

  it('Ateliers : le score d’un atelier noté s’affiche une fois terminé', async () => {
    const tree = await renderScreen(h(Ateliers));
    await act(async () => {
      progress!.markLabDone('zonage');
      progress!.saveQuizScore('lab-zonage', { correct: 7, total: 8 });
      progress!.markLabDone('pivot');
    });
    const text = screenText(tree);
    expect(text).toContain('7/8');
    expect(text).toContain('Terminé');
    await press(pressableWithText(tree, LABS[1].title));
    expect(mockedPush).toHaveBeenCalledWith({ pathname: '/lab/[id]', params: { id: LABS[1].id } });
  });
});
