/**
 * Tests d'intégration : parcours complets d'un apprenant à travers plusieurs
 * écrans réels, le vrai ProgressProvider et le stockage (AsyncStorage simulé
 * en mémoire). Un « redémarrage » de l'application est simulé en démontant
 * l'arbre puis en remontant un nouveau ProgressProvider sur le même stockage.
 */
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn() },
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

const mockWrites: { name: string; content: string }[] = [];
jest.mock('expo-file-system', () => ({
  File: class {
    uri: string;
    name: string;
    constructor(_parent: unknown, name: string) {
      this.name = name;
      this.uri = '/mock/cache/' + name;
    }
    write(content: string) {
      mockWrites.push({ name: this.name, content });
    }
  },
  Paths: { cache: '/mock/cache' },
}));

import { createElement as h, type ReactElement } from 'react';
import type { ReactTestRenderer } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { COURSE_MODULES } from '@/data/courses';
import { LABS } from '@/data/labs-registry';
import { QUIZ_QUESTIONS } from '@/data/quizzes';
import { TRIAGE_LOGS, ZONAGE_ITEMS } from '@/data/labs-data';
import { ProgressProvider, STORAGE_KEY, labScoreKey } from '@/lib/progress';
import Home from '@/app/(tabs)/index';
import Cours from '@/app/(tabs)/(cours)/cours';
import Ateliers from '@/app/(tabs)/(ateliers)/ateliers';
import ModuleScreen from '@/app/(tabs)/(cours)/module/[id]';
import QuizScreen from '@/app/(tabs)/(cours)/quiz/[id]';
import LabScreen from '@/app/(tabs)/(ateliers)/lab/[id]';
import { buttonLabel, pressablesOf, renderUI } from '../helpers/render';
import { flush, press, pressableWithText, screenText } from './helpers';

const mockedParams = useLocalSearchParams as jest.Mock;
const mockedPush = router.push as jest.Mock;

/** Monte un écran dans un ProgressProvider neuf et attend la lecture du stockage. */
async function openScreen(screen: ReactElement, params: Record<string, string> = {}): Promise<ReactTestRenderer> {
  mockedParams.mockReturnValue(params);
  const tree = renderUI(h(ProgressProvider, null, screen));
  await flush();
  return tree;
}

/** Contenu persisté actuellement dans le stockage. */
async function stored() {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : null;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  mockedPush.mockClear();
  mockWrites.length = 0;
  (Print.printToFileAsync as jest.Mock).mockClear();
  (Sharing.shareAsync as jest.Mock).mockClear();
  (Sharing.isAvailableAsync as jest.Mock).mockResolvedValue(true);
});

describe('Parcours apprenant : leçons → quiz → tableau de bord, avec redémarrage', () => {
  const mod = COURSE_MODULES[0];
  const questions = QUIZ_QUESTIONS.filter((q) => q.moduleId === mod.id);

  it('lit toutes les leçons, réussit le quiz et retrouve sa progression après redémarrage', async () => {
    // 1. Module : chaque leçon est validée une à une.
    const moduleTree = await openScreen(h(ModuleScreen), { id: mod.id });
    expect(screenText(moduleTree)).toContain(`0/${mod.lessons.length} leçons lues`);
    for (let i = 0; i < mod.lessons.length; i++) {
      await press(pressableWithText(moduleTree, 'Leçon lue et comprise'));
    }
    expect(screenText(moduleTree)).toContain(`${mod.lessons.length}/${mod.lessons.length} leçons lues`);
    expect(screenText(moduleTree)).toContain('Toutes les leçons sont lues');
    await press(pressableWithText(moduleTree, 'Passer le quiz'));
    expect(mockedPush).toHaveBeenCalledWith({ pathname: '/quiz/[id]', params: { id: mod.id } });
    moduleTree.unmount();

    // La progression des leçons est déjà persistée.
    expect((await stored()).lessonsDone).toEqual(mod.lessons.map((l) => l.id));

    // 2. Quiz : sans-faute.
    const quizTree = await openScreen(h(QuizScreen), { id: mod.id });
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      await press(pressablesOf(quizTree).find((p) => buttonLabel(p) === q.options[q.answerIndex])!);
      await press(pressableWithText(quizTree, 'Valider ma réponse'));
      await press(pressableWithText(quizTree, i + 1 < questions.length ? 'Question suivante' : 'Voir mon résultat'));
    }
    expect(screenText(quizTree)).toContain('Validé');
    quizTree.unmount();
    expect((await stored()).quizScores[mod.id]).toEqual({ correct: questions.length, total: questions.length });

    // 3. Redémarrage : le tableau de bord relit le stockage.
    const home = await openScreen(h(Home));
    const text = screenText(home);
    expect(text).toContain(`${mod.lessons.length}/`);
    expect(text).toContain(`1/${new Set(QUIZ_QUESTIONS.map((q) => q.moduleId)).size}`);
    // Le module 1 est terminé : la reprise propose le module suivant.
    expect(text).toContain(`Continuer : ${COURSE_MODULES[1].title}`);
    home.unmount();

    // 4. L'onglet Cours affiche le score du quiz.
    const cours = await openScreen(h(Cours));
    expect(screenText(cours)).toContain(`quiz ${questions.length}/${questions.length}`);
  });

  it('un quiz moins bien réussi ensuite ne dégrade pas le meilleur score persisté', async () => {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ lessonsDone: [], quizScores: { [mod.id]: { correct: 5, total: 5 } }, labsDone: [] }),
    );
    const quizTree = await openScreen(h(QuizScreen), { id: mod.id });
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const wrong = (q.answerIndex + 1) % q.options.length;
      await press(pressablesOf(quizTree).find((p) => buttonLabel(p) === q.options[wrong])!);
      await press(pressableWithText(quizTree, 'Valider ma réponse'));
      await press(pressableWithText(quizTree, i + 1 < questions.length ? 'Question suivante' : 'Voir mon résultat'));
    }
    expect(screenText(quizTree)).toContain(`0/${questions.length}`);
    expect((await stored()).quizScores[mod.id]).toEqual({ correct: 5, total: 5 });
  });
});

describe('Parcours atelier noté : liste → atelier → score persistant', () => {
  it('le triage parfait est enregistré et affiché après redémarrage', async () => {
    const list = await openScreen(h(Ateliers));
    await press(pressableWithText(list, LABS.find((l) => l.id === 'triage')!.title));
    expect(mockedPush).toHaveBeenCalledWith({ pathname: '/lab/[id]', params: { id: 'triage' } });
    list.unmount();

    const lab = await openScreen(h(LabScreen), { id: 'triage' });
    for (const log of TRIAGE_LOGS) {
      // Chaque carte a deux boutons « Normal » / « Suspect » dans l'ordre des journaux.
      const idx = TRIAGE_LOGS.indexOf(log);
      const verdict = log.suspicious ? 'Suspect' : 'Normal';
      const buttons = pressablesOf(lab).filter((p) => buttonLabel(p) === verdict);
      await press(buttons[idx]);
    }
    await press(pressableWithText(lab, 'Valider le triage'));
    expect(screenText(lab)).toContain(`${TRIAGE_LOGS.length}/${TRIAGE_LOGS.length} corrects`);
    lab.unmount();

    const persisted = await stored();
    expect(persisted.labsDone).toEqual(['triage']);
    expect(persisted.quizScores[labScoreKey('triage')]).toEqual({ correct: TRIAGE_LOGS.length, total: TRIAGE_LOGS.length });

    const again = await openScreen(h(Ateliers));
    expect(screenText(again)).toContain(`${TRIAGE_LOGS.length}/${TRIAGE_LOGS.length}`);
    again.unmount();

    const home = await openScreen(h(Home));
    expect(screenText(home)).toContain(`1/${LABS.length}`);
    // Un score d'atelier n'est pas compté comme un quiz de module.
    expect(screenText(home)).toContain(`0/${new Set(QUIZ_QUESTIONS.map((q) => q.moduleId)).size}`);
  });

  it('le zonage raté reste « à revoir » (pastille) mais l’atelier compte comme fait', async () => {
    const lab = await openScreen(h(LabScreen), { id: 'zonage' });
    for (let i = 0; i < ZONAGE_ITEMS.length; i++) {
      const item = ZONAGE_ITEMS[i];
      const wrong = pressablesOf(lab).find((p) => {
        const l = buttonLabel(p);
        return (l?.startsWith('Purdue') || l?.startsWith('DMZ')) && l !== item.zone;
      })!;
      await press(wrong);
      await press(pressableWithText(lab, 'Valider mon choix'));
      await press(pressableWithText(lab, i + 1 < ZONAGE_ITEMS.length ? 'Actif suivant' : 'Voir mon résultat'));
    }
    lab.unmount();
    const persisted = await stored();
    expect(persisted.labsDone).toContain('zonage');
    expect(persisted.quizScores[labScoreKey('zonage')]).toEqual({ correct: 0, total: ZONAGE_ITEMS.length });
  });
});

describe('Robustesse du stockage au démarrage', () => {
  it('un stockage corrompu est ignoré et la nouvelle progression est enregistrée proprement', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '{ pas du JSON');
    const mod = COURSE_MODULES[0];
    const tree = await openScreen(h(ModuleScreen), { id: mod.id });
    expect(screenText(tree)).toContain(`0/${mod.lessons.length} leçons lues`);
    await press(pressableWithText(tree, 'Leçon lue et comprise'));
    expect(await stored()).toEqual({ lessonsDone: [mod.lessons[0].id], quizScores: {}, labsDone: [] });
  });

  it('des identifiants obsolètes stockés ne gonflent pas la progression affichée', async () => {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ lessonsDone: ['lecon-supprimee'], quizScores: { 'module-supprime': { correct: 1, total: 1 } }, labsDone: ['lab-supprime'] }),
    );
    const home = await openScreen(h(Home));
    expect(screenText(home)).toContain('0%');
    expect(screenText(home)).toContain(`0/${LABS.length}`);
  });
});

describe('Parcours export : cours complet et module', () => {
  it('exporte le cours complet en PDF puis en Word depuis l’onglet Cours', async () => {
    const cours = await openScreen(h(Cours));
    await press(pressableWithText(cours, 'PDF'));
    await flush();
    const { html } = (Print.printToFileAsync as jest.Mock).mock.calls[0][0];
    for (const m of COURSE_MODULES) expect(html).toContain(`id="mod-${m.id}"`);
    expect(Sharing.shareAsync).toHaveBeenCalledWith('/mock/course.pdf', expect.objectContaining({ mimeType: 'application/pdf' }));

    await press(pressableWithText(cours, 'Word (.doc)'));
    await flush();
    expect(mockWrites).toHaveLength(1);
    expect(mockWrites[0].name).toBe('bg-cyber-ot-cours.doc');
    expect(Sharing.shareAsync).toHaveBeenLastCalledWith(
      '/mock/cache/bg-cyber-ot-cours.doc',
      expect.objectContaining({ mimeType: 'application/msword' }),
    );
  });

  it('exporte un module en Word avec un nom de fichier dédié, et signale un partage indisponible', async () => {
    const mod = COURSE_MODULES[1];
    const tree = await openScreen(h(ModuleScreen), { id: mod.id });
    await press(pressableWithText(tree, 'Module en Word'));
    await flush();
    expect(mockWrites[0].name).toBe(`bg-cyber-ot-${mod.id}.doc`);
    expect(mockWrites[0].content).toContain(mod.title);
    expect(mockWrites[0].content).not.toContain(COURSE_MODULES[0].lessons[0].title);

    (Sharing.isAvailableAsync as jest.Mock).mockResolvedValue(false);
    await press(pressableWithText(tree, 'Module en PDF'));
    await flush();
    expect(screenText(tree)).toContain("Le partage n'est pas disponible sur cet appareil");
    // Les boutons sont de nouveau utilisables après l'échec.
    expect(pressableWithText(tree, 'Module en PDF').props.disabled).toBeFalsy();
  });
});
