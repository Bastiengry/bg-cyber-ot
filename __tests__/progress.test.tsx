import { createElement, act } from 'react';
import { create } from 'react-test-renderer';
import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ProgressProvider, useProgress, type ProgressApi } from '@/lib/progress';
import { COURSE_MODULES } from '@/data/courses';

// Identifiants de leçons réels : les totaux ignorent les identifiants inconnus.
const [LESSON_A, LESSON_B, LESSON_X] = COURSE_MODULES[0].lessons.map((l) => l.id);

let captured: ProgressApi | null = null;

function Probe() {
  captured = useProgress();
  return createElement(Text, null, 'probe');
}

async function renderProvider() {
  captured = null;
  const tree = create(createElement(ProgressProvider, null, createElement(Probe)));
  await flushMicrotasks();
  return tree;
}

async function flushMicrotasks(): Promise<void> {
  await act(async () => {
    await Promise.resolve();
  });
  await act(async () => {
    await Promise.resolve();
  });
}

beforeEach(async () => {
  await AsyncStorage.clear();
  (AsyncStorage.getItem as jest.Mock).mockClear();
  (AsyncStorage.setItem as jest.Mock).mockClear();
});

describe('ProgressProvider', () => {
  it('démarre prêt avec un état vide', async () => {
    const tree = await renderProvider();
    expect(captured).not.toBeNull();
    expect(captured!.ready).toBe(true);
    expect(captured!.state).toEqual({ lessonsDone: [], quizScores: {}, labsDone: [] });
    tree.unmount();
  });

  it('marque une leçon comme faite, sans doublon', async () => {
    const tree = await renderProvider();
    await act(async () => {
      captured!.markLessonDone(LESSON_A);
    });
    await act(async () => {
      captured!.markLessonDone(LESSON_A);
    });
    expect(captured!.isLessonDone(LESSON_A)).toBe(true);
    expect(captured!.isLessonDone(LESSON_B)).toBe(false);
    expect(captured!.totals.lessonsDone).toBe(1);
    tree.unmount();
  });

  it('persiste la progression dans AsyncStorage', async () => {
    const tree = await renderProvider();
    await act(async () => {
      captured!.markLessonDone(LESSON_B);
      captured!.markLabDone('opcua');
    });
    expect(AsyncStorage.setItem).toHaveBeenCalled();
    const raw = await AsyncStorage.getItem('bg-cyber-ot-progress-v1');
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw!);
    expect(parsed.lessonsDone).toContain(LESSON_B);
    expect(parsed.labsDone).toContain('opcua');
    tree.unmount();
  });

  it('restaure la progression au chargement', async () => {
    await AsyncStorage.setItem(
      'bg-cyber-ot-progress-v1',
      JSON.stringify({
        lessonsDone: [LESSON_X],
        quizScores: { 'modbus-tcp': { correct: 4, total: 5 } },
        labsDone: ['danfoss'],
      }),
    );
    const tree = await renderProvider();
    expect(captured!.isLessonDone(LESSON_X)).toBe(true);
    expect(captured!.isLabDone('danfoss')).toBe(true);
    expect(captured!.isQuizDone('modbus-tcp')).toBe(true);
    expect(captured!.totals.lessonsDone).toBe(1);
    expect(captured!.totals.quizDone).toBe(1);
    expect(captured!.totals.labsDone).toBe(1);
    tree.unmount();
  });

  it('marque un atelier comme fait', async () => {
    const tree = await renderProvider();
    await act(async () => {
      captured!.markLabDone('zones62443');
    });
    expect(captured!.isLabDone('zones62443')).toBe(true);
    expect(captured!.totals.labsDone).toBe(1);
    await act(async () => {
      captured!.markLabDone('zones62443');
    });
    expect(captured!.totals.labsDone).toBe(1);
    tree.unmount();
  });

  it('garde le meilleur score de quiz (jamais de régression)', async () => {
    const tree = await renderProvider();
    await act(async () => {
      captured!.saveQuizScore('opc-ua', { correct: 3, total: 5 });
    });
    await act(async () => {
      captured!.saveQuizScore('opc-ua', { correct: 5, total: 5 });
    });
    await act(async () => {
      captured!.saveQuizScore('opc-ua', { correct: 1, total: 5 });
    });
    expect(captured!.state.quizScores['opc-ua']).toEqual({ correct: 5, total: 5 });
    tree.unmount();
  });

  it('calcule les totaux et le pourcentage global', async () => {
    const tree = await renderProvider();
    await act(async () => {
      captured!.saveQuizScore('opc-ua', { correct: 5, total: 5 });
    });
    const t = captured!.totals;
    expect(t.quizBestPct).toBe(100);
    expect(t.lessonsTotal).toBeGreaterThanOrEqual(30);
    expect(t.labsTotal).toBeGreaterThanOrEqual(8);
    expect(t.quizTotal).toBeGreaterThanOrEqual(10);
    expect(t.overallPct).toBeGreaterThan(0);
    expect(t.overallPct).toBeLessThanOrEqual(100);
    tree.unmount();
  });

  it('survit à un stockage corrompu (état vide, app prête)', async () => {
    (AsyncStorage.getItem as jest.Mock).mockImplementationOnce(async () => '{{pas du json');
    const tree = await renderProvider();
    expect(captured!.ready).toBe(true);
    expect(captured!.state.lessonsDone).toEqual([]);
    tree.unmount();
  });

  it('survit à un échec de lecture AsyncStorage', async () => {
    (AsyncStorage.getItem as jest.Mock).mockRejectedValueOnce(new Error('storage locked'));
    const tree = await renderProvider();
    expect(captured!.ready).toBe(true);
    tree.unmount();
  });

  it('ne compte pas les scores d’ateliers comme des quiz (régression)', async () => {
    const tree = await renderProvider();
    await act(async () => {
      captured!.saveQuizScore('lab-triage', { correct: 12, total: 12 });
      captured!.saveQuizScore('lab-zonage', { correct: 8, total: 8 });
      captured!.markLabDone('triage');
      captured!.markLabDone('zonage');
    });
    const t = captured!.totals;
    expect(t.quizDone).toBe(0);
    expect(t.quizPassed).toBe(0);
    expect(t.quizBestPct).toBe(0);
    expect(t.labsDone).toBe(2);
    tree.unmount();
  });

  it('une action faite avant la fin du chargement n’écrase pas la progression stockée', async () => {
    await AsyncStorage.setItem(
      'bg-cyber-ot-progress-v1',
      JSON.stringify({ lessonsDone: [LESSON_X], quizScores: {}, labsDone: ['danfoss'] }),
    );
    (AsyncStorage.setItem as jest.Mock).mockClear();
    let release!: () => void;
    const gate = new Promise<void>((r) => {
      release = r;
    });
    const realGetItem = (AsyncStorage.getItem as jest.Mock).getMockImplementation()!;
    (AsyncStorage.getItem as jest.Mock).mockImplementationOnce(async (key: string) => {
      await gate;
      return realGetItem(key);
    });

    captured = null;
    const tree = create(createElement(ProgressProvider, null, createElement(Probe)));
    await flushMicrotasks();
    expect(captured!.ready).toBe(false);

    // l'utilisateur coche une leçon pendant que la lecture est en cours
    await act(async () => {
      captured!.markLessonDone(LESSON_A);
    });
    // aucune écriture partielle avant la fin du chargement
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();

    await act(async () => {
      release();
    });
    await flushMicrotasks();

    expect(captured!.ready).toBe(true);
    expect(captured!.isLessonDone(LESSON_A)).toBe(true);
    expect(captured!.isLessonDone(LESSON_X)).toBe(true);
    expect(captured!.isLabDone('danfoss')).toBe(true);
    const parsed = JSON.parse((await AsyncStorage.getItem('bg-cyber-ot-progress-v1'))!);
    expect(parsed.lessonsDone).toEqual(expect.arrayContaining([LESSON_A, LESSON_X]));
    expect(parsed.labsDone).toEqual(['danfoss']);
    tree.unmount();
  });

  it('ignore les champs mal formés du stockage', async () => {
    await AsyncStorage.setItem(
      'bg-cyber-ot-progress-v1',
      JSON.stringify({ lessonsDone: 'pas-un-tableau', quizScores: { 'opc-ua': 'x' }, labsDone: [42, 'pivot'] }),
    );
    const tree = await renderProvider();
    expect(captured!.state).toEqual({ lessonsDone: [], quizScores: {}, labsDone: ['pivot'] });
    tree.unmount();
  });

  it('useProgress hors du ProgressProvider lève une erreur explicite', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => {
      act(() => {
        create(createElement(Probe));
      });
    }).toThrow('useProgress must be used within ProgressProvider');
    spy.mockRestore();
  });
});
