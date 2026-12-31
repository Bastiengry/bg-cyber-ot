import { createElement as h } from 'react';
import { act, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';
import { TextInput } from 'react-native';
import ChoiceLab, { type LabPhase } from '@/labs/choice-lab';
import { StuxnetVisual } from '@/labs/stuxnet-lab';
import { DanfossVisual } from '@/labs/danfoss-lab';
import ModbusLab from '@/labs/modbus-lab';
import TriageLab from '@/labs/triage-lab';
import ZonageLab from '@/labs/zonage-lab';
import { getLabEntry, LAB_COMPONENTS } from '@/labs';
import { LABS } from '@/data/labs-registry';
import { TRIAGE_LOGS, ZONAGE_ITEMS } from '@/data/labs-data';
import { buttonLabel, pressablesOf, renderUI } from './helpers/render';

function textContent(node: ReactTestInstance | string): string {
  if (typeof node === 'string') return node;
  return node.children.map(textContent).join('');
}

const text = (tree: ReactTestRenderer) => textContent(tree.root);

function press(p: { props: { onPress?: () => void } }) {
  return act(async () => {
    p.props.onPress?.();
  });
}

async function advance(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

function countBroken(tree: ReactTestRenderer): number {
  return (text(tree).match(/✖/g) ?? []).length;
}

describe('Registre des composants d’ateliers', () => {
  it('chaque atelier du registre a un composant, et réciproquement', () => {
    expect(Object.keys(LAB_COMPONENTS).sort()).toEqual(LABS.map((l) => l.id).sort());
  });

  it('la liste des ateliers notés est exacte', () => {
    const scored = Object.entries(LAB_COMPONENTS)
      .filter(([, e]) => e.kind === 'scored')
      .map(([id]) => id)
      .sort();
    expect(scored).toEqual(['auditeur62443', 'detection', 'dmz', 'entretien', 'kepserver', 'trames', 'triage', 'vulns', 'zonage']);
  });

  it('getLabEntry refuse les identifiants inconnus, vides ou hérités d’Object', () => {
    expect(getLabEntry('modbus')).toBe(LAB_COMPONENTS.modbus);
    expect(getLabEntry(undefined)).toBeUndefined();
    expect(getLabEntry('')).toBeUndefined();
    expect(getLabEntry('inconnu')).toBeUndefined();
    expect(getLabEntry('toString')).toBeUndefined();
    expect(getLabEntry('__proto__')).toBeUndefined();
  });
});

describe('StuxnetVisual', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('les centrifugeuses cassent même si le sabotage commence tard (régression)', async () => {
    const tree = renderUI(h(StuxnetVisual, { phaseIdx: 0, allDone: false }));
    // l'apprenant lit longuement les premières phases
    await advance(120_000);
    expect(countBroken(tree)).toBe(0);
    expect(text(tree)).toContain('fonctionnement stable');

    await act(async () => {
      tree.update(h(StuxnetVisual, { phaseIdx: 4, allDone: false }));
    });
    expect(text(tree)).toContain('Cascade perturbée');
    await advance(1200 * 10);
    expect(countBroken(tree)).toBe(1);
    await advance(1200 * 14);
    expect(countBroken(tree)).toBe(3);
    expect(text(tree)).toContain('3 centrifugeuse(s) cassée(s)');
  });

  it('une centrifugeuse cassée garde sa fréquence et la défense ramène les autres au nominal', async () => {
    const tree = renderUI(h(StuxnetVisual, { phaseIdx: 4, allDone: false }));
    await advance(1200 * 12);
    expect(countBroken(tree)).toBe(1);

    await act(async () => {
      tree.update(h(StuxnetVisual, { phaseIdx: 5, allDone: true }));
    });
    await advance(1200 * 20);
    expect(text(tree)).toContain('Sous contrôle');
    expect(countBroken(tree)).toBe(1);
    expect((text(tree).match(/1064 Hz/g) ?? []).length).toBe(11);
  });

  it('touchez une centrifugeuse : la mesure réelle diffère de l’affichage pupitre', async () => {
    const tree = renderUI(h(StuxnetVisual, { phaseIdx: 4, allDone: false }));
    await advance(1200 * 2);
    await press(pressablesOf(tree)[1]);
    expect(text(tree)).toContain('C02 — rotor IR-1');
    expect(text(tree)).toContain('valeurs normales rejouées');
    expect(text(tree)).toContain('(hors tolérance)');

    await advance(1200 * 10);
    await press(pressablesOf(tree)[3]);
    expect(text(tree)).toContain('rotor rompu');
  });
});

describe('DanfossVisual', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('le dégivrage forcé fait monter les températures, la défense les ramène', async () => {
    const tree = renderUI(h(DanfossVisual, { phaseIdx: 0, allDone: false }));
    expect(text(tree)).toContain('Veille');
    await advance(10_000);
    expect(text(tree)).not.toContain('🔥');

    await act(async () => {
      tree.update(h(DanfossVisual, { phaseIdx: 4, allDone: false }));
    });
    await advance(900 * 30);
    expect(text(tree)).toContain('Dégivrage forcé en cours');
    expect(text(tree)).toContain('🔥');

    await press(pressablesOf(tree)[4]);
    expect(text(tree)).toContain('Magasin 05');
    expect(text(tree)).toContain('80 °C');
    expect(text(tree)).toContain('EN COURS');

    await act(async () => {
      tree.update(h(DanfossVisual, { phaseIdx: 5, allDone: true }));
    });
    await advance(900 * 15);
    expect(text(tree)).toContain('Retour au froid');
    expect(text(tree)).not.toContain('🔥');
    expect(text(tree)).toContain('réarmée');
  });
});

describe('ChoiceLab — notification de fin', () => {
  const PHASES: LabPhase[] = [
    { title: 'Seule phase', brief: 'b', choices: [{ label: 'OK', correct: true, feedback: 'bien' }] },
  ];

  it('onCompleted n’est appelé qu’une fois même si le parent change de callback', async () => {
    const first = jest.fn();
    const props = { emoji: 'x', title: 'T', intro: 'i', objectives: ['o'], phases: PHASES, finalNote: 'f' };
    const tree = renderUI(h(ChoiceLab, { ...props, onCompleted: first }));
    await press(pressablesOf(tree).find((p) => buttonLabel(p) === 'Lancer le scénario')!);
    await press(pressablesOf(tree).find((p) => buttonLabel(p) === 'OK')!);
    await press(pressablesOf(tree).find((p) => buttonLabel(p) === 'Valider mon choix')!);
    expect(first).toHaveBeenCalledTimes(1);

    const second = jest.fn();
    await act(async () => {
      tree.update(h(ChoiceLab, { ...props, onCompleted: second }));
    });
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).not.toHaveBeenCalled();
  });
});

describe('ModbusLab — validation des trames d’écriture', () => {
  async function openWrite(tree: ReactTestRenderer, fc: 'FC5' | 'FC6', addr: string, value: string) {
    await press(pressablesOf(tree).find((p) => buttonLabel(p) === fc)!);
    const inputs = tree.root.findAll((n) => n.type === TextInput);
    await act(async () => {
      inputs[0].props.onChangeText(addr);
    });
    await act(async () => {
      inputs[1].props.onChangeText(value);
    });
    await press(pressablesOf(tree).find((p) => buttonLabel(p) === 'Envoyer la trame')!);
  }

  async function start() {
    const tree = renderUI(h(ModbusLab, { onCompleted: jest.fn() }));
    await press(pressablesOf(tree).find((p) => buttonLabel(p) === 'Lancer la simulation')!);
    return tree;
  }

  it('FC6 refuse une valeur hors d’un mot de 16 bits', async () => {
    const tree = await start();
    await openWrite(tree, 'FC6', '1', '70000');
    expect(text(tree)).toContain('valeur entre 0 et 65535');
    expect(text(tree)).not.toContain('70000');
  });

  it('FC6 accepte 65535 et met à jour le registre', async () => {
    const tree = await start();
    await openWrite(tree, 'FC6', '3', '65535');
    expect(text(tree)).toContain('FC6 write register 40003 = 65535');
  });

  it('FC5 refuse un état de bobine autre que 0 ou 1', async () => {
    const tree = await start();
    await openWrite(tree, 'FC5', '1', '5');
    expect(text(tree)).toContain('état de bobine 0 ou 1 attendu');
    await openWrite(tree, 'FC5', '1', '');
    expect(text(tree)).not.toContain('FC5 write single coil');
    await openWrite(tree, 'FC5', '2', '0');
    expect(text(tree)).toContain('FC5 write single coil 2 = 0');
  });

  it('la saisie ne garde que les chiffres', async () => {
    const tree = await start();
    await openWrite(tree, 'FC6', 'a2b', '7-1');
    expect(text(tree)).toContain('FC6 write register 40002 = 71');
    expect(text(tree)).toContain('Température restaurée à 71 °C');
  });
});

describe('Relance des ateliers notés', () => {
  it('Triage : « Refaire l’atelier » efface les réponses', async () => {
    const tree = renderUI(h(TriageLab, { onComplete: jest.fn() }));
    const normals = pressablesOf(tree).filter((p) => buttonLabel(p) === 'Normal');
    for (const b of normals) await press(b);
    await press(pressablesOf(tree).find((p) => (buttonLabel(p) ?? '').startsWith('Valider le triage'))!);
    await press(pressablesOf(tree).find((p) => buttonLabel(p) === 'Refaire l’atelier')!);
    const validate = pressablesOf(tree).find((p) => (buttonLabel(p) ?? '').startsWith('Valider le triage'))!;
    expect(buttonLabel(validate)).toBe(`Valider le triage (0/${TRIAGE_LOGS.length})`);
    expect(validate.props.disabled).toBe(true);
  });

  it('Zonage : un score sous 80 % est à revoir, « Refaire » repart du premier actif', async () => {
    const onComplete = jest.fn();
    const tree = renderUI(h(ZonageLab, { onComplete }));
    for (const item of ZONAGE_ITEMS) {
      const wrong = pressablesOf(tree).find((p) => {
        const l = buttonLabel(p);
        return l?.startsWith('Purdue') || l?.startsWith('DMZ') ? l !== item.zone : false;
      })!;
      await press(wrong);
      await press(pressablesOf(tree).find((p) => buttonLabel(p) === 'Valider mon choix')!);
      await press(pressablesOf(tree).find((p) => ['Actif suivant', 'Voir mon résultat'].includes(buttonLabel(p) ?? ''))!);
    }
    expect(onComplete).toHaveBeenCalledWith({ correct: 0, total: ZONAGE_ITEMS.length });
    expect(text(tree)).toContain('Objectif 80%');
    await press(pressablesOf(tree).find((p) => buttonLabel(p) === 'Refaire')!);
    expect(text(tree)).toContain(`ACTIF 1 / ${ZONAGE_ITEMS.length}`);
  });
});
