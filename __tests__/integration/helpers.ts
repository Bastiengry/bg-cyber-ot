import { act } from 'react';
import type { ReactTestInstance, ReactTestRenderer } from 'react-test-renderer';
import { pressablesOf } from '../helpers/render';

/** Texte concaténé d'une instance et de tous ses descendants. */
export function textContent(node: ReactTestInstance | string): string {
  if (typeof node === 'string') return node;
  return node.children.map(textContent).join('');
}

/** Texte visible de tout l'arbre rendu. */
export function screenText(tree: ReactTestRenderer): string {
  return textContent(tree.root);
}

/** Premier bouton (Pressable) dont le texte contient `text`. */
export function pressableWithText(tree: ReactTestRenderer, text: string): ReactTestInstance {
  const found = pressablesOf(tree).find((p) => textContent(p).includes(text));
  if (!found) throw new Error(`Aucun bouton contenant « ${text} »`);
  return found;
}

/** Appuie sur un bouton et laisse React traiter les mises à jour. */
export function press(p: ReactTestInstance): Promise<void> {
  return act(async () => {
    p.props.onPress?.();
  });
}

/** Laisse s'exécuter les promesses en attente (lecture AsyncStorage, etc.). */
export function flush(): Promise<void> {
  return act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}
