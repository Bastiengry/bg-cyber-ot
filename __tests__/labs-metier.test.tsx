/** Ateliers métier : moteur CaseLab, études de cas notées et scénarios. */
import { createElement as h, type ComponentType } from 'react';
import { act, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';
import { LABS } from '@/data/labs-registry';
import { LAB_COMPONENTS } from '@/labs';
import AuditLab, { OBJECTIVES as AUDIT_OBJ, PHASES as AUDIT_PHASES } from '@/labs/audit-lab';
import Auditeur62443Lab, { CASES as A62443_CASES } from '@/labs/auditeur62443-lab';
import BatimentLab, { OBJECTIVES as BAT_OBJ, PHASES as BAT_PHASES } from '@/labs/batiment-lab';
import type { LabCase } from '@/labs/case-lab';
import type { LabPhase } from '@/labs/choice-lab';
import DetectionLab, { CASES as DETECTION_CASES } from '@/labs/detection-lab';
import DmzLab, { CASES as DMZ_CASES } from '@/labs/dmz-lab';
import DomaineOtLab, { OBJECTIVES as DOMAINE_OBJ, PHASES as DOMAINE_PHASES } from '@/labs/domaine-ot-lab';
import EntretienLab, { CASES as ENTRETIEN_CASES } from '@/labs/entretien-lab';
import ForensiqueLab, { OBJECTIVES as FOR_OBJ, PHASES as FOR_PHASES } from '@/labs/forensique-lab';
import KepserverLab, { CASES as KEP_CASES } from '@/labs/kepserver-lab';
import OpcuaDmzLab, { OBJECTIVES as UADMZ_OBJ, PHASES as UADMZ_PHASES } from '@/labs/opcua-dmz-lab';
import RisqueLab, { OBJECTIVES as RISQUE_OBJ, PHASES as RISQUE_PHASES } from '@/labs/risque-lab';
import TelemaintenanceLab, { OBJECTIVES as TELE_OBJ, PHASES as TELE_PHASES } from '@/labs/telemaintenance-lab';
import TramesLab, { CASES as TRAMES_CASES } from '@/labs/trames-lab';
import type { LabResult } from '@/lib/labs';
import { buttonLabel, pressablesOf, renderUI } from './helpers/render';

function textContent(node: ReactTestInstance | string): string {
  return typeof node === 'string' ? node : node.children.map(textContent).join('');
}
const text = (tree: ReactTestRenderer) => textContent(tree.root);

function button(tree: ReactTestRenderer, label: string): ReactTestInstance {
  const found = pressablesOf(tree).find((p) => buttonLabel(p) === label);
  if (!found) throw new Error(`Bouton « ${label} » introuvable`);
  return found;
}

/** Appuie `times` fois avant tout nouveau rendu (double appui). */
const press = (target: ReactTestInstance, times = 1) =>
  act(async () => {
    for (let i = 0; i < times; i++) target.props.onPress();
  });

type Scored = { id: string; unit: string; Component: ComponentType<{ onComplete: (r: LabResult) => void }>; cases: LabCase[] };
const SCORED: Scored[] = [
  { id: 'trames', unit: 'Trame', Component: TramesLab, cases: TRAMES_CASES },
  { id: 'detection', unit: 'Situation', Component: DetectionLab, cases: DETECTION_CASES },
  { id: 'entretien', unit: 'Question', Component: EntretienLab, cases: ENTRETIEN_CASES },
  { id: 'auditeur62443', unit: 'Constat', Component: Auditeur62443Lab, cases: A62443_CASES },
  { id: 'dmz', unit: 'Demande', Component: DmzLab, cases: DMZ_CASES },
  { id: 'kepserver', unit: 'Situation', Component: KepserverLab, cases: KEP_CASES },
];

const SCENARIOS: { id: string; Component: ComponentType<{ onCompleted: () => void }>; objectives: string[]; phases: LabPhase[] }[] = [
  { id: 'telemaintenance', Component: TelemaintenanceLab, objectives: TELE_OBJ, phases: TELE_PHASES },
  { id: 'risque', Component: RisqueLab, objectives: RISQUE_OBJ, phases: RISQUE_PHASES },
  { id: 'batiment', Component: BatimentLab, objectives: BAT_OBJ, phases: BAT_PHASES },
  { id: 'forensique', Component: ForensiqueLab, objectives: FOR_OBJ, phases: FOR_PHASES },
  { id: 'opcua-dmz', Component: OpcuaDmzLab, objectives: UADMZ_OBJ, phases: UADMZ_PHASES },
  { id: 'domaine-ot', Component: DomaineOtLab, objectives: DOMAINE_OBJ, phases: DOMAINE_PHASES },
  { id: 'audit', Component: AuditLab, objectives: AUDIT_OBJ, phases: AUDIT_PHASES },
];

describe.each(SCORED)('Étude de cas « $id »', ({ id, unit, Component, cases }) => {
  const nextLabel = (i: number) => (i + 1 < cases.length ? `${unit} suivante` : 'Voir mon résultat');

  it('est enregistrée comme atelier noté, avec des données valides', () => {
    expect(LAB_COMPONENTS[id]).toEqual({ kind: 'scored', Component });
    expect(new Set(cases.map((c) => c.id)).size).toBe(cases.length);
    for (const c of cases) {
      expect(new Set(c.options).size).toBe(c.options.length);
      expect(c.options.length).toBeGreaterThanOrEqual(3);
      expect(c.options[c.answerIndex]).toBeDefined();
      expect(c.why.length).toBeGreaterThan(40);
    }
  });

  it('un sans-faute, même en double appui, envoie un seul score complet', async () => {
    const onComplete = jest.fn();
    const tree = renderUI(h(Component, { onComplete }));
    for (const [i, c] of cases.entries()) {
      expect(text(tree)).toContain(`${unit.toUpperCase()} ${i + 1} / ${cases.length}`);
      // sélection seule puis double sélection : rien n'est révélé tant que
      // « Valider mon choix » n'est pas pressé (et il est désactivé à vide)
      expect(button(tree, 'Valider mon choix').props.disabled).toBe(true);
      await press(button(tree, c.options[c.answerIndex]), 2);
      expect(text(tree)).not.toContain('✔ Correct');
      await press(button(tree, 'Valider mon choix'), 2);
      expect(text(tree)).toContain('✔ Correct');
      expect(text(tree)).toContain(c.why);
      await press(button(tree, nextLabel(i)), 2);
    }
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ correct: cases.length, total: cases.length });
    expect(text(tree)).not.toContain('Objectif 80 %');
  });

  it('tout faux donne 0, puis « Refaire » repart du début', async () => {
    const onComplete = jest.fn();
    const tree = renderUI(h(Component, { onComplete }));
    for (const [i, c] of cases.entries()) {
      await press(button(tree, c.options.find((_, o) => o !== c.answerIndex)!));
      await press(button(tree, 'Valider mon choix'));
      expect(text(tree)).toContain('✘ À revoir');
      await press(button(tree, nextLabel(i)));
    }
    expect(onComplete).toHaveBeenCalledWith({ correct: 0, total: cases.length });
    expect(text(tree)).toContain('Objectif 80 %');
    await press(button(tree, 'Refaire'));
    expect(text(tree)).toContain(`${unit.toUpperCase()} 1 / ${cases.length}`);
  });
});

describe.each(SCENARIOS)('Atelier scénarisé « $id »', ({ id, Component, objectives, phases }) => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('compte un objectif et un seul bon choix par étape', () => {
    expect(LAB_COMPONENTS[id]).toEqual({ kind: 'scenario', Component });
    expect(objectives).toHaveLength(phases.length);
    for (const p of phases) {
      expect(p.choices.filter((c) => c.correct)).toHaveLength(1);
      expect(p.choices.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('explique une erreur sans avancer, puis va jusqu’au bout', async () => {
    const onCompleted = jest.fn();
    const tree = renderUI(h(Component, { onCompleted }));
    await press(button(tree, 'Lancer le scénario'));
    for (const [i, p] of phases.entries()) {
      for (const wrong of p.choices.filter((c) => !c.correct)) {
        await press(button(tree, wrong.label));
        await press(button(tree, 'Valider mon choix'));
        expect(text(tree)).toContain(wrong.feedback);
        expect(text(tree)).toContain(`Étape ${i + 1} / ${phases.length}`);
      }
      expect(onCompleted).not.toHaveBeenCalled();
      await press(button(tree, p.choices.find((c) => c.correct)!.label));
      await press(button(tree, 'Valider mon choix'));
      await act(async () => {
        jest.runOnlyPendingTimers();
      });
    }
    expect(text(tree)).toContain('Scénario réussi ✅');
    expect(onCompleted).toHaveBeenCalledTimes(1);
  });
});

describe('Exactitude des trames', () => {
  const bytesOf = (id: string) =>
    TRAMES_CASES.find((c) => c.id === id)!
      .evidence!.filter((l) => /^([0-9A-F]{2})( [0-9A-F]{2})*$/.test(l))
      .join(' ')
      .split(' ')
      .map((b) => parseInt(b, 16));

  it.each(TRAMES_CASES.filter((c) => c.id.startsWith('modbus')).map((c) => c.id))('%s : la longueur MBAP est juste', (id) => {
    const b = bytesOf(id);
    expect(b.slice(2, 4)).toEqual([0, 0]);
    expect((b[4] << 8) | b[5]).toBe(b.length - 6);
  });

  it.each(['s7-connexion', 's7-stop'])('%s : la longueur TPKT est juste', (id) => {
    const b = bytesOf(id);
    expect(b.slice(0, 2)).toEqual([3, 0]);
    expect((b[2] << 8) | b[3]).toBe(b.length);
  });

  it('IEC 104 et EtherNet/IP ont la taille annoncée', () => {
    const iec = bytesOf('iec104');
    expect(iec[1]).toBe(iec.length - 2);
    expect(bytesOf('enip-identite')).toHaveLength(24);
  });
});

it('les sous-titres du registre annoncent le bon nombre de cas', () => {
  for (const { id, cases } of SCORED) {
    const announced = LABS.find((l) => l.id === id)!.subtitle.match(/^(\d+) /);
    if (announced) expect(Number(announced[1])).toBe(cases.length);
  }
});
