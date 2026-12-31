/**
 * Tests de non-régression des anomalies corrigées : double appui, fin
 * d'atelier prématurée, styles du quiz, nom de fichier d'export, reprise du
 * tableau de bord, ProgressBar avec une valeur non finie…
 */
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: jest.fn(() => ({})),
}));

import { act, createElement as h, type ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import { COURSE_MODULES } from '@/data/courses';
import { QUIZ_QUESTIONS } from '@/data/quizzes';
import { TRIAGE_LOGS, ZONAGE_ITEMS } from '@/data/labs-data';
import { ProgressBar, clampPct } from '@/components/ui';
import ChoiceLab, { type LabPhase } from '@/labs/choice-lab';
import TriageLab from '@/labs/triage-lab';
import ZonageLab from '@/labs/zonage-lab';
import { exportFileName } from '@/lib/export';
import { shuffle, shuffledIndices } from '@/lib/random';
import { ProgressProvider, STORAGE_KEY } from '@/lib/progress';
import Home from '@/app/(tabs)/index';
import Cours from '@/app/(tabs)/(cours)/cours';
import QuizScreen from '@/app/(tabs)/(cours)/quiz/[id]';
import { buttonLabel, pressablesOf, renderUI } from './helpers/render';
import { flush, press, pressableWithText, screenText } from './integration/helpers';

const mockedParams = useLocalSearchParams as jest.Mock;
const mockedPush = router.push as jest.Mock;

beforeEach(async () => {
  await AsyncStorage.clear();
  mockedPush.mockClear();
});

/** Appuie deux fois dans le même lot React : simule un double appui rapide. */
function doublePress(onPress: () => void) {
  return act(async () => {
    onPress();
    onPress();
  });
}

describe('shuffle / shuffledIndices', () => {
  it('renvoie une permutation sans modifier la source', () => {
    const src = [1, 2, 3, 4, 5];
    const out = shuffle(src);
    expect(src).toEqual([1, 2, 3, 4, 5]);
    expect([...out].sort()).toEqual(src);
  });

  it('est déterministe avec une source d’aléa injectée', () => {
    // random() = 0 : chaque élément est échangé avec le premier.
    expect(shuffle(['a', 'b', 'c'], () => 0)).toEqual(['b', 'c', 'a']);
    expect(shuffle(['a', 'b', 'c'], () => 0.999)).toEqual(['a', 'b', 'c']);
  });

  it('gère les tailles limites', () => {
    expect(shuffledIndices(0)).toEqual([]);
    expect(shuffledIndices(-3)).toEqual([]);
    expect(shuffledIndices(1)).toEqual([0]);
    expect([...shuffledIndices(6)].sort()).toEqual([0, 1, 2, 3, 4, 5]);
  });
});

describe('ProgressBar / clampPct', () => {
  it('borne le pourcentage et neutralise NaN / Infinity', () => {
    expect(clampPct(-5)).toBe(0);
    expect(clampPct(42)).toBe(42);
    expect(clampPct(250)).toBe(100);
    expect(clampPct(NaN)).toBe(0);
    expect(clampPct(Infinity)).toBe(0);
  });

  it('expose une valeur accessible arrondie et une largeur valide', () => {
    const tree = renderUI(h(ProgressBar, { pct: NaN }));
    const track = tree.root.findAll((n) => n.props.accessibilityRole === 'progressbar')[0];
    expect(track.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 0 });
    expect(JSON.stringify(tree.toJSON())).toContain('"width":"0%"');
  });
});

describe('exportFileName', () => {
  it('nomme le cours complet sans identifiant ou avec un identifiant inconnu', () => {
    expect(exportFileName()).toBe('bg-cyber-ot-cours.doc');
    // Avant correction : « bg-cyber-ot-../x.doc » alors que tout le cours était exporté.
    expect(exportFileName('../x')).toBe('bg-cyber-ot-cours.doc');
  });

  it('nomme un module existant d’après son identifiant', () => {
    const mod = COURSE_MODULES[2];
    expect(exportFileName(mod.id)).toBe(`bg-cyber-ot-${mod.id}.doc`);
  });
});

describe('ChoiceLab — robustesse', () => {
  const PHASES: LabPhase[] = [1, 2, 3].map((n) => ({
    title: `Étape ${n}`,
    brief: `Brief ${n}`,
    choices: [
      { label: `Bon ${n}`, correct: true, feedback: `Bravo ${n}` },
      { label: `Faux ${n}`, correct: false, feedback: `Raté ${n}` },
    ],
  }));

  function renderLab(objectives: string[], onCompleted = jest.fn()) {
    const tree = renderUI(
      h(ChoiceLab, { emoji: '🧪', title: 'T', intro: 'I', objectives, phases: PHASES, finalNote: 'Fin', onCompleted }),
    );
    return { tree, onCompleted };
  }

  async function start(tree: ReturnType<typeof renderUI>) {
    await press(pressableWithText(tree, 'Lancer le scénario'));
  }

  it('un double appui sur le bon choix puis la validation ne saute pas l’étape suivante', async () => {
    const { tree, onCompleted } = renderLab(['o1', 'o2', 'o3']);
    await start(tree);
    const good = pressableWithText(tree, 'Bon 1');
    await doublePress(good.props.onPress);
    const validate = pressableWithText(tree, 'Valider mon choix');
    await doublePress(validate.props.onPress);
    expect(screenText(tree)).toContain('Étape 2 / 3');
    expect(onCompleted).not.toHaveBeenCalled();
  });

  it('affiche l’explication du bon choix après validation', async () => {
    const { tree } = renderLab(['o1', 'o2', 'o3']);
    await start(tree);
    await press(pressableWithText(tree, 'Bon 1'));
    expect(screenText(tree)).not.toContain('✔ Bonne décision');
    await press(pressableWithText(tree, 'Valider mon choix'));
    expect(screenText(tree)).toContain('✔ Bonne décision');
    expect(screenText(tree)).toContain('Bravo 1');
  });

  it('ne termine pas avant la dernière étape, même avec moins d’objectifs que d’étapes', async () => {
    // Avant correction : avec 2 objectifs pour 3 étapes, l'atelier était
    // déclaré terminé dès la 2e étape.
    const { tree, onCompleted } = renderLab(['o1', 'o2']);
    await start(tree);
    for (const label of ['Bon 1', 'Bon 2', 'Bon 3']) {
      await press(pressableWithText(tree, label));
      await press(pressableWithText(tree, 'Valider mon choix'));
    }
    expect(onCompleted).toHaveBeenCalledTimes(1);
    expect(screenText(tree)).toContain('Scénario réussi');
  });

  it('un mauvais choix validé affiche le retour d’erreur sans avancer', async () => {
    const { tree } = renderLab(['o1', 'o2', 'o3']);
    await start(tree);
    await press(pressableWithText(tree, 'Faux 1'));
    await press(pressableWithText(tree, 'Valider mon choix'));
    expect(screenText(tree)).toContain('✘ Raté 1');
    expect(screenText(tree)).toContain('Étape 1 / 3');
  });
});

describe('Ateliers scénarisés : un objectif par étape', () => {
  // Capture les props transmises à ChoiceLab par chaque atelier.
  it('chaque atelier ChoiceLab déclare autant d’objectifs que d’étapes', () => {
    jest.isolateModules(() => {
      const captured: { title: string; objectives: string[]; phases: LabPhase[] }[] = [];
      jest.doMock('@/labs/choice-lab', () => ({
        __esModule: true,
        default: (props: { title: string; objectives: string[]; phases: LabPhase[] }) => {
          captured.push(props);
          return null;
        },
      }));
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { LAB_COMPONENTS } = require('@/labs') as typeof import('@/labs');
      for (const [id, entry] of Object.entries(LAB_COMPONENTS)) {
        if (entry.kind !== 'scenario' || id === 'modbus') continue;
        const Component = entry.Component;
        renderUI(h(Component, { onCompleted: () => undefined }));
      }
      expect(captured.length).toBeGreaterThanOrEqual(8);
      for (const p of captured) {
        expect({ lab: p.title, objectives: p.objectives.length }).toEqual({ lab: p.title, objectives: p.phases.length });
        for (const phase of p.phases) {
          expect(phase.choices.filter((c) => c.correct)).toHaveLength(1);
        }
      }
      jest.dontMock('@/labs/choice-lab');
    });
  });
});

describe('Ateliers notés — double appui', () => {
  it('Zonage : un double appui sur une zone ne compte qu’une fois, le score n’est envoyé qu’une fois', async () => {
    const onComplete = jest.fn();
    const tree = renderUI(h(ZonageLab, { onComplete }));
    for (let i = 0; i < ZONAGE_ITEMS.length; i++) {
      const zone = pressablesOf(tree).find((p) => buttonLabel(p) === ZONAGE_ITEMS[i].zone)!;
      await doublePress(zone.props.onPress);
      const validate = pressableWithText(tree, 'Valider mon choix');
      await doublePress(validate.props.onPress);
      const next = pressableWithText(tree, i + 1 < ZONAGE_ITEMS.length ? 'Actif suivant' : 'Voir mon résultat');
      if (i + 1 < ZONAGE_ITEMS.length) await press(next);
      else await doublePress(next.props.onPress);
    }
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ correct: ZONAGE_ITEMS.length, total: ZONAGE_ITEMS.length });
  });

  it('Triage : un double appui sur « Valider » n’envoie le score qu’une fois', async () => {
    const onComplete = jest.fn();
    const tree = renderUI(h(TriageLab, { onComplete }));
    expect(screenText(tree)).toContain(`Encore ${TRIAGE_LOGS.length} journaux à classer`);
    for (let i = 0; i < TRIAGE_LOGS.length; i++) {
      await press(pressablesOf(tree).filter((p) => buttonLabel(p) === 'Normal')[i]);
    }
    expect(screenText(tree)).not.toContain('à classer');
    await doublePress(pressableWithText(tree, 'Valider le triage').props.onPress);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('Triage : indique le dernier journal restant au singulier', async () => {
    const tree = renderUI(h(TriageLab, { onComplete: jest.fn() }));
    for (let i = 0; i < TRIAGE_LOGS.length - 1; i++) {
      await press(pressablesOf(tree).filter((p) => buttonLabel(p) === 'Suspect')[i]);
    }
    expect(screenText(tree)).toContain('Encore 1 journal à classer');
  });
});

async function openScreen(screen: ReactElement, params: Record<string, string> = {}) {
  mockedParams.mockReturnValue(params);
  const tree = renderUI(h(ProgressProvider, null, screen));
  await flush();
  return tree;
}

describe('Écran Quiz — correctifs', () => {
  const mod = COURSE_MODULES[0];
  const questions = QUIZ_QUESTIONS.filter((q) => q.moduleId === mod.id);

  it('un double appui (sélection puis validation) ne compte qu’un point', async () => {
    const tree = await openScreen(h(QuizScreen), { id: mod.id });
    const q = questions[0];
    const right = pressablesOf(tree).find((p) => buttonLabel(p) === q.options[q.answerIndex])!;
    await doublePress(right.props.onPress);
    await press(pressableWithText(tree, 'Valider ma réponse'));
    for (let i = 1; i < questions.length; i++) {
      await press(pressableWithText(tree, 'Question suivante'));
      const qi = questions[i];
      await press(pressablesOf(tree).find((p) => buttonLabel(p) === qi.options[(qi.answerIndex + 1) % qi.options.length])!);
      await press(pressableWithText(tree, 'Valider ma réponse'));
    }
    await press(pressableWithText(tree, 'Voir mon résultat'));
    expect(screenText(tree)).toContain(`1/${questions.length}`);
  });

  it('les options corrigées conservent le style de base (marges, bordure)', async () => {
    const tree = await openScreen(h(QuizScreen), { id: mod.id });
    const q = questions[0];
    const wrongIdx = (q.answerIndex + 1) % q.options.length;
    await press(pressablesOf(tree).find((p) => buttonLabel(p) === q.options[wrongIdx])!);
    await press(pressableWithText(tree, 'Valider ma réponse'));
    for (const idx of [q.answerIndex, wrongIdx]) {
      const option = pressablesOf(tree).find((p) => buttonLabel(p) === q.options[idx])!;
      const style = StyleSheet.flatten(option.props.style);
      expect(style.padding).toBeGreaterThan(0);
      expect(style.borderWidth).toBe(1);
      expect(style.borderRadius).toBeGreaterThan(0);
    }
    // Les options sont verrouillées une fois la correction révélée.
    expect(pressablesOf(tree).find((p) => buttonLabel(p) === q.options[q.answerIndex])!.props.disabled).toBe(true);
  });

  it('mélange l’ordre des options affichées', async () => {
    const spy = jest.spyOn(Math, 'random').mockReturnValue(0);
    try {
      const tree = await openScreen(h(QuizScreen), { id: mod.id });
      const q = questions[0];
      const labels = pressablesOf(tree)
        .map((p) => buttonLabel(p))
        .filter((l): l is string => !!l && q.options.includes(l));
      expect(labels).toEqual(shuffle(q.options, () => 0));
      expect(labels).not.toEqual(q.options);
    } finally {
      spy.mockRestore();
    }
  });
});

describe('Tableau de bord — carte de reprise', () => {
  const allLessons = COURSE_MODULES.flatMap((m) => m.lessons.map((l) => l.id));
  const quizModuleIds = [...new Set(QUIZ_QUESTIONS.map((q) => q.moduleId))];

  it('toutes les leçons lues : propose le premier quiz non validé', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ lessonsDone: allLessons, quizScores: {}, labsDone: [] }));
    const tree = await openScreen(h(Home));
    expect(screenText(tree)).toContain(`Valider : ${COURSE_MODULES[0].title}`);
    await press(pressableWithText(tree, 'Valider :'));
    expect(mockedPush).toHaveBeenCalledWith({ pathname: '/quiz/[id]', params: { id: COURSE_MODULES[0].id } }, { withAnchor: true });
  });

  it('tout est lu et validé : affiche « Programme terminé » sans carte « Continuer »', async () => {
    const quizScores = Object.fromEntries(quizModuleIds.map((id) => [id, { correct: 5, total: 5 }]));
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ lessonsDone: allLessons, quizScores, labsDone: [] }));
    const tree = await openScreen(h(Home));
    expect(screenText(tree)).toContain('Programme terminé');
    expect(screenText(tree)).not.toContain('Continuer :');
  });
});

describe('Onglet Cours — pastille de quiz', () => {
  it('un quiz échoué est signalé en ambre, un quiz réussi en vert', async () => {
    const [a, b] = COURSE_MODULES;
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ lessonsDone: [], quizScores: { [a.id]: { correct: 1, total: 5 }, [b.id]: { correct: 5, total: 5 } }, labsDone: [] }),
    );
    const tree = await openScreen(h(Cours));
    const json = JSON.stringify(tree.toJSON());
    expect(json).toContain('1/5');
    expect(json).toContain('5/5');
    const pillColor = (label: string) =>
      tree.root.findAll((n) => n.props.children === label && typeof n.type === 'string')[0]?.props.style;
    expect(JSON.stringify(pillColor('1/5'))).toContain('#F5A623');
    expect(JSON.stringify(pillColor('5/5'))).toContain('#39D98A');
  });
});
