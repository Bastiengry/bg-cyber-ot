import { createElement as h } from 'react';
import Constants from 'expo-constants';
import Menu from '@/app/(tabs)/menu';
import { COURSE_MODULES } from '@/data/courses';
import { LABS } from '@/data/labs-registry';
import { getAppName, getAppVersion } from '@/lib/app-info';
import appJson from '../app.json';
import packageJson from '../package.json';
import { renderUI } from './helpers/render';
import { screenText } from './integration/helpers';

jest.mock('expo-constants', () => ({ __esModule: true, default: { expoConfig: null } }));
const constants = Constants as unknown as { expoConfig: { name?: string; version?: string } | null };

beforeEach(() => {
  constants.expoConfig = appJson.expo;
});

describe('Version de l’application', () => {
  it('vient de app.json', () => {
    expect(getAppVersion()).toBe(appJson.expo.version);
    expect(getAppName()).toBe(appJson.expo.name);
  });

  it('a une valeur de repli sans configuration', () => {
    constants.expoConfig = null;
    expect(getAppVersion()).toBe('inconnue');
    expect(getAppName()).toBe('BG Cyber OT');
  });

  it('est identique dans package.json et app.json', () => {
    expect(packageJson.version).toBe(appJson.expo.version);
  });
});

describe('Écran Menu', () => {
  it('affiche la version et le contenu embarqué', () => {
    const tree = renderUI(h(Menu));
    expect(screenText(tree)).toContain(`Version${appJson.expo.version}`);
    expect(screenText(tree)).toContain(`Modules de cours${COURSE_MODULES.length}`);
    expect(screenText(tree)).toContain(`Ateliers${LABS.length}`);
    expect(tree.root.findAllByProps({ accessibilityLabel: `Version : ${appJson.expo.version}` }).length).toBeGreaterThan(0);
  });
});
