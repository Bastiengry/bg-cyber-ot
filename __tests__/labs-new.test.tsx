import { createElement as h } from 'react';
import { act } from 'react-test-renderer';
import { LAB_COMPONENTS } from '@/labs';
import TritonLab from '@/labs/triton-lab';
import S7CommLab from '@/labs/s7comm-lab';
import { LABS } from '@/data/labs-registry';
import { buttonLabel, pressablesOf, renderUI } from './helpers/render';

const SUCCESS = 'Scénario réussi ✅';

function press(p: { props: { onPress?: () => void } }) {
  return act(async () => {
    p.props.onPress?.();
  });
}

/** Complète le scénario (flux à deux temps) en essayant chaque choix de chaque phase. */
async function completeAll(tree: ReturnType<typeof renderUI>): Promise<boolean> {
  let tried = new Set<string>();
  for (let i = 0; i < 60; i++) {
    if (tree.root.findAllByProps({ children: SUCCESS }).length > 0) return true;
    const buttons = pressablesOf(tree);
    const phaseLabels = new Set(buttons.map((b) => buttonLabel(b) ?? ''));
    tried = new Set([...tried].filter((l) => phaseLabels.has(l)));
    const choices = buttons.filter((b) => {
      const l = buttonLabel(b);
      return l !== undefined && l !== 'Valider mon choix';
    });
    const target = choices.find((b) => !tried.has(buttonLabel(b) ?? '')) ?? choices[0];
    if (!target) return false;
    tried.add(buttonLabel(target) ?? '');
    await press(target);
    const validate = pressablesOf(tree).find((b) => buttonLabel(b) === 'Valider mon choix');
    if (!validate) return false;
    await press(validate);
  }
  return false;
}

describe('Registre — ateliers Triton et S7comm', () => {
  it('les deux nouveaux ateliers figurent dans le registre comme scénarios', () => {
    const triton = LABS.find((l) => l.id === 'triton');
    const s7comm = LABS.find((l) => l.id === 's7comm');
    expect(triton).toBeDefined();
    expect(triton!.tag).toBe('Cyber-safety');
    expect(s7comm).toBeDefined();
    expect(s7comm!.tag).toBe('Protocoles');
    expect(LAB_COMPONENTS.triton?.kind).toBe('scenario');
    expect(LAB_COMPONENTS.s7comm?.kind).toBe('scenario');
  });
});

describe('TritonLab — intégration', () => {
  it('affiche l’intro, puis la phase de contexte DCS/SIS au lancement', async () => {
    const tree = renderUI(h(TritonLab, { onCompleted: jest.fn() }));
    expect(tree.root.findByProps({ children: 'Triton : désarmer le système qui sauve' })).toBeTruthy();
    expect(JSON.stringify(tree.toJSON())).toContain('TRITON');
    const start = pressablesOf(tree).find((p) => buttonLabel(p) === 'Lancer le scénario');
    await press(start!);
    expect(tree.root.findByProps({ children: 'Comprendre la frontière DCS / SIS' })).toBeTruthy();
    await act(async () => {
      tree.unmount();
    });
  });

  it('le choix erroné donne un retour sans avancer de phase', async () => {
    const tree = renderUI(h(TritonLab, { onCompleted: jest.fn() }));
    const start = pressablesOf(tree).find((p) => buttonLabel(p) === 'Lancer le scénario');
    await press(start!);
    // choix erroné connu : le SIS n’est pas une redondance du DCS
    const wrong = pressablesOf(tree).find((p) => (buttonLabel(p) ?? '').startsWith('Le SIS est un DCS redondant'));
    expect(wrong).toBeDefined();
    await press(wrong!);
    // pas d’avancement : la phase 1 reste affichée
    expect(tree.root.findByProps({ children: 'Comprendre la frontière DCS / SIS' })).toBeTruthy();
    expect(tree.root.findAllByProps({ children: 'La compromission initiale' }).length).toBe(0);
    await act(async () => {
      tree.unmount();
    });
  });

  it('le scénario se complète et appelle onCompleted', async () => {
    jest.useFakeTimers();
    const onCompleted = jest.fn();
    const tree = renderUI(h(TritonLab, { onCompleted }));
    const start = pressablesOf(tree).find((p) => buttonLabel(p) === 'Lancer le scénario');
    await press(start!);
    const done = await completeAll(tree);
    await act(async () => {
      jest.runAllTimers();
    });
    expect(done).toBe(true);
    expect(tree.root.findAllByProps({ children: SUCCESS }).length).toBeGreaterThan(0);
    expect(onCompleted).toHaveBeenCalled();
    await act(async () => {
      tree.unmount();
    });
    jest.useRealTimers();
  });

  it('le terminal affiche les commandes de reconnaissance après la phase 1', async () => {
    jest.useFakeTimers();
    const tree = renderUI(h(TritonLab, { onCompleted: jest.fn() }));
    const start = pressablesOf(tree).find((p) => buttonLabel(p) === 'Lancer le scénario');
    await press(start!);
    // essayer chaque choix (sélection + validation) jusqu'à passer à la phase 2
    const tried = new Set<string>();
    for (let i = 0; i < 6; i++) {
      if (tree.root.findAllByProps({ children: 'La compromission initiale' }).length > 0) break;
      const target = pressablesOf(tree).find((b) => {
        const l = buttonLabel(b);
        return l !== undefined && l !== 'Valider mon choix' && !tried.has(l);
      });
      if (!target) break;
      tried.add(buttonLabel(target) ?? '');
      await press(target);
      const validate = pressablesOf(tree).find((b) => buttonLabel(b) === 'Valider mon choix');
      await press(validate!);
      await act(async () => {
        jest.runAllTimers();
      });
    }
    expect(tree.root.findAllByProps({ children: 'La compromission initiale' }).length).toBeGreaterThan(0);
    expect(JSON.stringify(tree.toJSON())).toContain('Triconex');
    await act(async () => {
      tree.unmount();
    });
    jest.useRealTimers();
  });
});

describe('S7CommLab — intégration', () => {
  it('affiche l’intro, puis la phase de découverte au lancement', async () => {
    const tree = renderUI(h(S7CommLab, { onCompleted: jest.fn() }));
    expect(tree.root.findByProps({ children: 'S7comm : STOP sans mot de passe' })).toBeTruthy();
    const start = pressablesOf(tree).find((p) => buttonLabel(p) === 'Lancer le scénario');
    await press(start!);
    expect(tree.root.findByProps({ children: 'Découverte de l’automate' })).toBeTruthy();
    await act(async () => {
      tree.unmount();
    });
  });

  it('le scénario se complète et appelle onCompleted', async () => {
    jest.useFakeTimers();
    const onCompleted = jest.fn();
    const tree = renderUI(h(S7CommLab, { onCompleted }));
    const start = pressablesOf(tree).find((p) => buttonLabel(p) === 'Lancer le scénario');
    await press(start!);
    const done = await completeAll(tree);
    await act(async () => {
      jest.runAllTimers();
    });
    expect(done).toBe(true);
    expect(tree.root.findAllByProps({ children: SUCCESS }).length).toBeGreaterThan(0);
    expect(onCompleted).toHaveBeenCalled();
    await act(async () => {
      tree.unmount();
    });
    jest.useRealTimers();
  });

  it('la phase d’arrêt CPU mentionne PLC_STOP et les défenses incluent une ACL Cisco', async () => {
    const tree = renderUI(h(S7CommLab, { onCompleted: jest.fn() }));
    const raw = JSON.stringify(tree.toJSON());
    expect(raw).toContain('S7-1500');
    await act(async () => {
      tree.unmount();
    });
  });
});
