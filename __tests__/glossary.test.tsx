// Le mock maison ne fournit pas les contextes dont le routeur a besoin.
jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { COURSE_MODULES } from '@/data/courses';
import { GLOSSARY, searchGlossary } from '@/data/glossary';
import { QUIZ_QUESTIONS } from '@/data/quizzes';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('Glossaire — données', () => {
  it('contient des termes uniques, définis et triés', () => {
    const terms = GLOSSARY.map((e) => e.term);
    expect(new Set(terms).size).toBe(terms.length);
    expect(terms).toEqual([...terms].sort((a, b) => a.localeCompare(b, 'fr')));
    for (const e of GLOSSARY) expect(e.definition).toMatch(/^.{20,}\.$/);
  });

  it('cherche sans tenir compte des accents ni de la casse', () => {
    expect(searchGlossary('EVENEMENT redoute')[0].term).toBe('Événement redouté');
    expect(searchGlossary('  ')).toBe(GLOSSARY);
    expect(searchGlossary('zzzz')).toEqual([]);
  });

  it('place les noms correspondants avant les définitions', () => {
    const results = searchGlossary('sis');
    expect(results[0].term).toBe('SIS');
    expect(results.map((e) => e.term)).toContain('BPCS');
  });
});

describe('Glossaire — écran', () => {
  it('filtre pendant la saisie et signale une recherche vide', async () => {
    await renderRouter('./src/app', { initialUrl: '/glossaire' });
    const input = screen.getByLabelText('Rechercher dans le glossaire');
    await fireEvent.changeText(input, 'goose');
    expect(screen.getByText('GOOSE')).toBeOnTheScreen();
    await fireEvent.changeText(input, 'zzzz');
    expect(screen.getByText(/Aucun terme trouvé/)).toBeOnTheScreen();
  });

  it.each(['/cours', '/menu'])('s’ouvre depuis %s et revient en arrière', async (from) => {
    await renderRouter('./src/app', { initialUrl: from });
    await fireEvent.press(screen.getByText('Ouvrir le glossaire'));
    await waitFor(() => expect(screen).toHavePathname('/glossaire'));
    await act(async () => router.back());
    await waitFor(() => expect(screen).toHavePathname('/cours'));
  });
});

describe('OPC UA — certificat et mot de passe (principe de la norme)', () => {
  const mod = COURSE_MODULES.find((m) => m.id === 'opc-ua')!;

  it('consacre une leçon à chaque verrou : la norme d’abord, KEPServerEX en exemple', () => {
    for (const id of ['opcua-certificat', 'opcua-mot-de-passe']) {
      const body = mod.lessons.find((l) => l.id === id)!.body.join(' ');
      expect(body).toContain('KEPServerEX');
      expect(body.indexOf('norme')).toBeLessThan(body.indexOf('KEPServerEX'));
    }
  });

  it('interroge sur les deux verrous', () => {
    const prompts = QUIZ_QUESTIONS.filter((q) => q.moduleId === 'opc-ua').map((q) => q.prompt).join(' ');
    expect(prompts).toContain('certificat');
    expect(prompts).toContain('mot de passe');
  });
});

it('chaque module compte au moins 4 questions', () => {
  for (const m of COURSE_MODULES) {
    expect(QUIZ_QUESTIONS.filter((q) => q.moduleId === m.id).length).toBeGreaterThanOrEqual(4);
  }
});
