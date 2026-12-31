/**
 * Non-régression Modbus : l'ordre des deux actions de réponse (restaurer la
 * température / bloquer l'attaquant) est libre — l'objectif final est validé
 * dès que les deux sont faites, sans exiger une relecture FC3.
 */
jest.mock('expo-router', () => ({ router: { push: jest.fn(), back: jest.fn() } }));

import { act, createElement as h } from 'react';
import ModbusLab from '@/labs/modbus-lab';
import { buttonLabel, pressablesOf, renderUI } from './helpers/render';

function press(tree: any, label: string | RegExp) {
  const p = pressablesOf(tree).find((b) => {
    const l = buttonLabel(b) ?? '';
    return typeof label === 'string' ? l === label : label.test(l);
  });
  if (!p) throw new Error(`bouton introuvable: ${label}`);
  return act(async () => {
    p.props.onPress?.();
  });
}

function setInputs(tree: any, addr: string, value: string) {
  const { TextInput } = require('react-native');
  const inputs = tree.root.findAll((n: any) => n.type === TextInput);
  act(() => {
    inputs[0].props.onChangeText(addr);
  });
  act(() => {
    inputs[1].props.onChangeText(value);
  });
}

/** Parcours commun : inventaire (FC1), baseline (FC3), attaque, détection (FC3). */
async function reachResponsePhase(onCompleted: jest.Mock) {
  const tree = renderUI(h(ModbusLab, { onCompleted }));
  await press(tree, 'Lancer la simulation');
  await press(tree, 'FC1');
  await press(tree, 'Envoyer la trame');
  await press(tree, 'FC3');
  await press(tree, 'Envoyer la trame');
  await press(tree, /Simuler le trafic/);
  await act(async () => {
    await new Promise((r) => setTimeout(r, 4500));
  });
  await press(tree, 'FC3');
  await press(tree, 'Envoyer la trame');
  return tree;
}

describe('Modbus — réponse à incident (ordre libre)', () => {
  it('blocage avant restauration : le scénario se valide sans relecture FC3', async () => {
    const onCompleted = jest.fn();
    const tree = await reachResponsePhase(onCompleted);

    await press(tree, /Bloquer 10\.42\.8\.66/);
    await press(tree, 'FC6');
    setInputs(tree, '2', '71');
    await press(tree, 'Envoyer la trame');

    const text = JSON.stringify(tree.toJSON());
    expect(text).toContain('Atelier réussi ✅');
    expect(onCompleted).toHaveBeenCalled();
  }, 20000);

  it('restauration avant blocage : le scénario se valide aussi', async () => {
    const onCompleted = jest.fn();
    const tree = await reachResponsePhase(onCompleted);

    await press(tree, 'FC6');
    setInputs(tree, '2', '71');
    await press(tree, 'Envoyer la trame');
    await press(tree, /Bloquer 10\.42\.8\.66/);

    const text = JSON.stringify(tree.toJSON());
    expect(text).toContain('Atelier réussi ✅');
    expect(onCompleted).toHaveBeenCalled();
  }, 20000);
});
