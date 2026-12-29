/** Cas limites non couverts par les autres suites : états pressés, erreurs, chargement. */
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), dismissTo: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: jest.fn(() => ({})),
}));
jest.mock('@/lib/export', () => ({ exportCoursePdf: jest.fn(), exportCourseDoc: jest.fn() }));

import { act, createElement as h, type ReactElement } from 'react';
import { StyleSheet, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams } from 'expo-router';
import ModuleScreen from '@/app/(tabs)/(cours)/module/[id]';
import Cours from '@/app/(tabs)/(cours)/cours';
import LabScreen from '@/app/(tabs)/(ateliers)/lab/[id]';
import { Card, PrimaryButton } from '@/components/ui';
import { COURSE_MODULES } from '@/data/courses';
import { exportCourseDoc, exportCoursePdf } from '@/lib/export';
import { ProgressProvider, STORAGE_KEY, useProgress, type ProgressApi } from '@/lib/progress';
import ModbusLab from '@/labs/modbus-lab';
import ZonageLab from '@/labs/zonage-lab';
import { pressablesOf, renderUI } from './helpers/render';
import { flush, press, pressableWithText, screenText } from './integration/helpers';

const mod = COURSE_MODULES[0];
const pdf = exportCoursePdf as jest.Mock;
const doc = exportCourseDoc as jest.Mock;

let progress: ProgressApi;
function Probe() {
  progress = useProgress();
  return null;
}

async function openScreen(screen: ReactElement, params: Record<string, string> = {}) {
  (useLocalSearchParams as jest.Mock).mockReturnValue(params);
  const tree = renderUI(h(ProgressProvider, null, screen, h(Probe)));
  await flush();
  return tree;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  pdf.mockReset().mockResolvedValue(undefined);
  doc.mockReset().mockResolvedValue(undefined);
});

describe('Retour visuel à l’appui', () => {
  const opacity = (p: { props: { style: (s: { pressed: boolean }) => object } }, pressed: boolean) =>
    StyleSheet.flatten(p.props.style({ pressed })) as { opacity?: number };

  it('une carte et un bouton s’atténuent quand on appuie', () => {
    const card = pressablesOf(renderUI(h(Card, { onPress: jest.fn(), children: h(Text, null, 'x') })))[0];
    const button = pressablesOf(renderUI(h(PrimaryButton, { label: 'x', onPress: jest.fn() })))[0];
    for (const p of [card, button] as unknown as Parameters<typeof opacity>[0][]) {
      expect(opacity(p, false).opacity).toBeUndefined();
      expect(opacity(p, true).opacity).toBeLessThan(1);
    }
  });

  it('une carte sans bordure n’en dessine pas', () => {
    const json = JSON.stringify(renderUI(h(Card, { bordered: false, children: h(Text, null, 'x') })).toJSON());
    expect(json).not.toContain('borderWidth');
  });
});

describe.each([
  ['Module', () => h(ModuleScreen), 'Module en PDF', 'Module en Word'],
  ['Cours', () => h(Cours), 'PDF', 'Word (.doc)'],
])('Export depuis l’écran %s', (_name, screen, pdfLabel, docLabel) => {
  it.each([
    [pdfLabel, pdf],
    [docLabel, doc],
  ])('« %s » : bloque les boutons pendant la génération', async (label, mock) => {
    let finish!: () => void;
    mock.mockReturnValue(new Promise<void>((r) => (finish = r)));
    const tree = await openScreen(screen(), { id: mod.id });
    await press(pressableWithText(tree, label));
    expect(pressableWithText(tree, 'Génération…').props.disabled).toBe(true);
    await act(async () => finish());
    expect(screenText(tree)).not.toContain('Génération…');
  });

  it('affiche un message générique si l’échec n’est pas une Error', async () => {
    pdf.mockRejectedValue('panne');
    const tree = await openScreen(screen(), { id: mod.id });
    await press(pressableWithText(tree, pdfLabel));
    expect(screenText(tree)).toContain('Export impossible sur cet appareil');
  });
});

describe('Écran Module — appel au quiz', () => {
  it.each([
    [{ correct: 5, total: 5 }, 'Meilleur score : 5/5 · validé ✅'],
    [{ correct: 1, total: 5 }, 'Meilleur score : 1/5 · objectif 80 %'],
  ])('après un quiz %j', async (score, expected) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ lessonsDone: [], quizScores: { [mod.id]: score }, labsDone: [] }));
    const tree = await openScreen(h(ModuleScreen), { id: mod.id });
    expect(screenText(tree)).toContain(expected);
    expect(screenText(tree)).toContain('Refaire le quiz');
  });
});

describe('Atelier sans identifiant', () => {
  it('affiche « Atelier introuvable » et n’enregistre rien', async () => {
    const tree = await openScreen(h(LabScreen));
    expect(screenText(tree)).toContain('Atelier introuvable');
    expect(progress.state.labsDone).toEqual([]);
  });
});

describe('Progression — chargement et doublons', () => {
  it('un quiz échoué ne compte pas dans la progression globale', async () => {
    await openScreen(h(Text));
    await act(async () => COURSE_MODULES.forEach((m) => progress.saveQuizScore(m.id, { correct: 0, total: 5 })));
    expect(progress.totals.quizDone).toBe(COURSE_MODULES.length);
    expect(progress.totals.overallPct).toBe(0);
  });

  it('refaire un atelier ou relire une leçon ne crée pas de doublon', async () => {
    await openScreen(h(Text));
    await act(async () => {
      progress.markLabDone('pivot');
      progress.markLabDone('pivot');
      progress.markLessonDone(mod.lessons[0].id);
      progress.markLessonDone(mod.lessons[0].id);
    });
    expect(progress.state).toMatchObject({ labsDone: ['pivot'], lessonsDone: [mod.lessons[0].id] });
  });

  it('une action faite avant la fin du chargement, stockage vide, est enregistrée', async () => {
    renderUI(h(ProgressProvider, null, h(Probe)));
    act(() => progress.markLabDone('pivot'));
    await flush();
    expect(JSON.parse((await AsyncStorage.getItem(STORAGE_KEY))!).labsDone).toEqual(['pivot']);
  });

  it('une lecture qui aboutit après le démontage est ignorée, un échec d’écriture aussi', async () => {
    let resolve!: (v: string | null) => void;
    (AsyncStorage.getItem as jest.Mock).mockReturnValueOnce(new Promise((r) => (resolve = r)));
    renderUI(h(ProgressProvider, null, h(Probe))).unmount();
    resolve(null);
    await flush();
    expect(progress.ready).toBe(false);

    await openScreen(h(Text));
    (AsyncStorage.setItem as jest.Mock).mockRejectedValueOnce(new Error('disque plein'));
    await act(async () => progress.markLabDone('pivot'));
    expect(progress.isLabDone('pivot')).toBe(true);
  });
});

describe('Ateliers — entrées invalides', () => {
  it('Zonage : « suivant » sans réponse ne fait rien', () => {
    const tree = renderUI(h(ZonageLab, { onComplete: jest.fn() }));
    const before = screenText(tree);
    pressablesOf(tree).filter((p) => p.props.disabled).forEach((p) => act(() => p.props.onPress()));
    expect(screenText(tree)).toBe(before);
  });

  it.each([
    ['FC5', '7', '1', 'saisir une bobine entre 0 et 2'],
    ['FC5', '1', '3', 'état de bobine 0 ou 1 attendu'],
    ['FC6', '9', '71', 'registre 1 à 4'],
    ['FC6', '2', '70000', 'valeur entre 0 et 65535'],
  ])('Modbus : %s adresse %s valeur %s est refusée', async (fc, addr, value, message) => {
    const tree = renderUI(h(ModbusLab, { onCompleted: jest.fn() }));
    await press(pressableWithText(tree, 'Lancer la simulation'));
    await press(pressableWithText(tree, fc));
    const [addrInput, valueInput] = tree.root.findAll((n) => typeof n.type === 'string' && !!n.props.onChangeText);
    act(() => addrInput.props.onChangeText(addr));
    act(() => valueInput.props.onChangeText(value));
    await press(pressableWithText(tree, 'Envoyer la trame'));
    expect(screenText(tree)).toContain(message);
  });
});
