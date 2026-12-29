/**
 * Navigation réelle : les routes de src/app sont montées avec Expo Router
 * (aucun mock du routeur). Vérifie la barre d'onglets et les piles Cours et
 * Ateliers.
 */
// Le mock maison ne fournit pas les contextes dont le routeur a besoin.
jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COURSE_MODULES } from '@/data/courses';
import { LABS } from '@/data/labs-registry';
import { STORAGE_KEY } from '@/lib/progress';

const TABS = ['Accueil', 'Cours', 'Ateliers', 'Menu'];
const mod = COURSE_MODULES[0];

const open = (initialUrl: string) => renderRouter('./src/app', { initialUrl });

/** Bouton d'onglet (libellé iOS : « Cours, tab, 2 of 4 »). */
const tab = (label: string) => screen.getByLabelText(new RegExp(`^${label}, tab`));

/** Appuie sur un onglet de la barre du bas. */
async function pressTab(label: string) {
  await fireEvent.press(tab(label));
}

/** Vérifie que les quatre onglets sont affichés et lequel est actif. */
function expectTabs(active: string) {
  for (const t of TABS) expect(tab(t)).toBeOnTheScreen();
  expect(screen.getByTestId(`tab-actif-${active}`)).toBeOnTheScreen();
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('Barre d’onglets', () => {
  it('ouvre chaque section depuis la barre du bas', async () => {
    await open('/');
    expect(screen).toHavePathname('/');
    expectTabs('accueil');
    await pressTab('Cours');
    expect(screen).toHavePathname('/cours');
    expectTabs('cours');
    await pressTab('Ateliers');
    expect(screen).toHavePathname('/ateliers');
    expectTabs('ateliers');
    await pressTab('Menu');
    expect(screen).toHavePathname('/menu');
    expectTabs('menu');
    await pressTab('Accueil');
    expect(screen).toHavePathname('/');
  });

  it.each([
    [`/module/${mod.id}`, 'cours'],
    [`/quiz/${mod.id}`, 'cours'],
    ['/examen/iec-62443', 'cours'],
    ['/lab/triage', 'ateliers'],
  ])('reste visible sur %s', async (url, active) => {
    await open(url);
    expect(screen).toHavePathname(url);
    expectTabs(active);
  });
});

describe('Zone système', () => {
  it('la barre d’onglets réserve la place de la barre de navigation du téléphone', async () => {
    const insets = useSafeAreaInsets as jest.Mock;
    const original = insets.getMockImplementation();
    insets.mockReturnValue({ top: 0, left: 0, right: 0, bottom: 34 });
    try {
      await open('/');
      const json = JSON.stringify(screen.toJSON());
      expect(json).toContain('"height":92'); // 58 + 34
      expect(json).toContain('"paddingBottom":34');
    } finally {
      insets.mockReset().mockImplementation(original);
    }
  });
});

describe('Piles Cours et Ateliers', () => {
  it('un module ouvert depuis l’Accueil revient à la liste des cours', async () => {
    await open('/');
    await fireEvent.press(screen.getByText(`Continuer : ${mod.title}`));
    expect(screen).toHavePathname(`/module/${mod.id}`);
    expectTabs('cours');
    await act(async () => router.back());
    expect(screen).toHavePathname('/cours');
  });

  it('un atelier ouvert depuis l’Accueil revient à la liste des ateliers', async () => {
    await open('/');
    await fireEvent.press(screen.getByText(`Prochain atelier : ${LABS[0].title}`));
    expect(screen).toHavePathname(`/lab/${LABS[0].id}`);
    await act(async () => router.back());
    expect(screen).toHavePathname('/ateliers');
  });

  it('chaque onglet conserve sa position, un second appui revient à la liste', async () => {
    await open('/cours');
    await fireEvent.press(screen.getByText(mod.title));
    expect(screen).toHavePathname(`/module/${mod.id}`);
    await pressTab('Ateliers');
    await pressTab('Cours');
    expect(screen).toHavePathname(`/module/${mod.id}`);
    await pressTab('Cours');
    // Le retour à la racine de la pile est déclenché à la frame suivante.
    await waitFor(() => expect(screen).toHavePathname('/cours'));
  });

  it('« Retour au module » ouvre le module même si le quiz vient de l’Accueil', async () => {
    // Toutes les leçons lues : l'Accueil mène directement au quiz.
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ lessonsDone: COURSE_MODULES.flatMap((m) => m.lessons.map((l) => l.id)), quizScores: {}, labsDone: [] }),
    );
    await open('/');
    await fireEvent.press(await screen.findByText(`Valider : ${mod.title}`));
    expect(screen).toHavePathname(`/quiz/${mod.id}`);
    await act(async () => router.dismissTo({ pathname: '/module/[id]', params: { id: mod.id } }));
    expect(screen).toHavePathname(`/module/${mod.id}`);
    await act(async () => router.back());
    expect(screen).toHavePathname('/cours');
  });
});
