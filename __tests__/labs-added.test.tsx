import { createElement as h, type ComponentType } from 'react';
import { act, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';
import { LAB_COMPONENTS } from '@/labs';
import type { LabPhase } from '@/labs/choice-lab';
import RansomwareLab, { OBJECTIVES as RANSOM_OBJ, PHASES as RANSOM_PHASES } from '@/labs/ransomware-lab';
import Iec104Lab, { OBJECTIVES as IEC_OBJ, PHASES as IEC_PHASES } from '@/labs/iec104-lab';
import VulnsLab from '@/labs/vulns-lab';
import { LABS } from '@/data/labs-registry';
import { VULN_ACTIONS, VULN_ITEMS } from '@/data/labs-data';
import { buttonLabel, pressablesOf, renderUI } from './helpers/render';

const SUCCESS = 'Scénario réussi ✅';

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

function button(tree: ReactTestRenderer, label: string): ReactTestInstance {
  const found = pressablesOf(tree).find((p) => buttonLabel(p) === label);
  if (!found) throw new Error(`Bouton « ${label} » introuvable`);
  return found;
}

const SCENARIOS: {
  id: string;
  Component: ComponentType<{ onCompleted: () => void }>;
  objectives: string[];
  phases: LabPhase[];
}[] = [
  { id: 'ransomware', Component: RansomwareLab, objectives: RANSOM_OBJ, phases: RANSOM_PHASES },
  { id: 'iec104', Component: Iec104Lab, objectives: IEC_OBJ, phases: IEC_PHASES },
];

describe('Registre — ateliers ajoutés', () => {
  it('ransomware et iec104 sont des scénarios, vulns est noté', () => {
    expect(LABS.find((l) => l.id === 'ransomware')?.tag).toBe('Gestion de crise');
    expect(LABS.find((l) => l.id === 'iec104')?.tag).toBe('Protocoles');
    expect(LABS.find((l) => l.id === 'vulns')?.tag).toBe('Gestion des risques');
    expect(LAB_COMPONENTS.ransomware?.kind).toBe('scenario');
    expect(LAB_COMPONENTS.iec104?.kind).toBe('scenario');
    expect(LAB_COMPONENTS.vulns?.kind).toBe('scored');
  });
});

describe.each(SCENARIOS)('Atelier scénarisé « $id »', ({ Component, objectives, phases }) => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('compte un objectif par étape, chacune avec exactement un bon choix', () => {
    expect(objectives).toHaveLength(phases.length);
    for (const p of phases) {
      expect(p.choices.filter((c) => c.correct)).toHaveLength(1);
      expect(p.choices.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('un mauvais choix affiche son retour sans avancer', async () => {
    const tree = renderUI(h(Component, { onCompleted: jest.fn() }));
    await press(button(tree, 'Lancer le scénario'));
    const wrong = phases[0].choices.find((c) => !c.correct)!;
    await press(button(tree, wrong.label));
    await press(button(tree, 'Valider mon choix'));
    expect(text(tree)).toContain(wrong.feedback);
    expect(text(tree)).toContain(`Étape 1 / ${phases.length}`);
  });

  it('les bons choix mènent au succès et notifient onCompleted une seule fois', async () => {
    const onCompleted = jest.fn();
    const tree = renderUI(h(Component, { onCompleted }));
    await press(button(tree, 'Lancer le scénario'));
    for (const [i, p] of phases.entries()) {
      expect(text(tree)).toContain(`Étape ${i + 1} / ${phases.length}`);
      expect(onCompleted).not.toHaveBeenCalled();
      await press(button(tree, p.choices.find((c) => c.correct)!.label));
      await press(button(tree, 'Valider mon choix'));
      await act(async () => {
        jest.runOnlyPendingTimers();
      });
    }
    expect(tree.root.findAllByProps({ children: SUCCESS }).length).toBeGreaterThan(0);
    expect(onCompleted).toHaveBeenCalledTimes(1);
  });
});

describe('VulnsLab — priorisation de vulnérabilités', () => {
  const nextLabel = (i: number) => (i + 1 < VULN_ITEMS.length ? 'Vulnérabilité suivante' : 'Voir mon résultat');

  it('les données proposent 8 vulnérabilités avec une décision valide', () => {
    expect(VULN_ITEMS).toHaveLength(8);
    expect(new Set(VULN_ITEMS.map((v) => v.id)).size).toBe(VULN_ITEMS.length);
    for (const v of VULN_ITEMS) expect(VULN_ACTIONS).toContain(v.expected);
    // chaque décision est attendue au moins une fois
    for (const a of VULN_ACTIONS) expect(VULN_ITEMS.some((v) => v.expected === a)).toBe(true);
  });

  it('un sans-faute donne 8/8 et le message de réussite', async () => {
    const onComplete = jest.fn();
    const tree = renderUI(h(VulnsLab, { onComplete }));
    expect(text(tree)).toContain(`VULNÉRABILITÉ 1 / ${VULN_ITEMS.length}`);
    for (const [i, v] of VULN_ITEMS.entries()) {
      await press(button(tree, v.expected));
      expect(text(tree)).not.toContain('✔ Correct');
      await press(button(tree, 'Valider ma décision'));
      expect(text(tree)).toContain('✔ Correct');
      await press(button(tree, nextLabel(i)));
    }
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ correct: VULN_ITEMS.length, total: VULN_ITEMS.length });
    expect(text(tree)).toContain('Priorisation maîtrisée');
  });

  it('tout faux donne 0, révèle la bonne décision, et « Refaire » repart du début', async () => {
    const onComplete = jest.fn();
    const tree = renderUI(h(VulnsLab, { onComplete }));
    for (const [i, v] of VULN_ITEMS.entries()) {
      const wrong = VULN_ACTIONS.find((a) => a !== v.expected)!;
      await press(button(tree, wrong));
      await press(button(tree, 'Valider ma décision'));
      expect(text(tree)).toContain(`✘ Réponse : ${v.expected}`);
      await press(button(tree, nextLabel(i)));
    }
    expect(onComplete).toHaveBeenCalledWith({ correct: 0, total: VULN_ITEMS.length });
    expect(text(tree)).toContain('Objectif 80%');
    await press(button(tree, 'Refaire'));
    expect(text(tree)).toContain(`VULNÉRABILITÉ 1 / ${VULN_ITEMS.length}`);
  });

  it('un double appui sur une décision ne compte qu’une fois, un double appui final n’envoie qu’un score', async () => {
    const onComplete = jest.fn();
    const tree = renderUI(h(VulnsLab, { onComplete }));
    for (const [i, v] of VULN_ITEMS.entries()) {
      const target = button(tree, v.expected);
      await act(async () => {
        target.props.onPress();
        target.props.onPress(); // double sélection, sans effet supplémentaire
      });
      const validate = button(tree, 'Valider ma décision');
      await act(async () => {
        validate.props.onPress();
        validate.props.onPress(); // double validation : le point compte une fois
      });
      const next = button(tree, nextLabel(i));
      await act(async () => {
        next.props.onPress();
        next.props.onPress();
      });
    }
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ correct: VULN_ITEMS.length, total: VULN_ITEMS.length });
  });

  it('le bouton de validation est désactivé tant qu’aucune décision n’est prise', () => {
    const tree = renderUI(h(VulnsLab, { onComplete: jest.fn() }));
    expect(button(tree, 'Valider ma décision').props.disabled).toBe(true);
  });
});
