import { Colors } from '@/constants/theme';

/** Style d'en-tête commun aux onglets et aux piles de navigation. */
export const headerOptions = {
  headerStyle: { backgroundColor: Colors.background },
  headerTintColor: Colors.text,
  headerTitleStyle: { fontWeight: '800' },
  headerShadowVisible: false,
} as const;

/** Options communes aux piles « Cours » et « Ateliers ». */
export const stackOptions = {
  ...headerOptions,
  headerBackTitle: 'Retour',
  contentStyle: { backgroundColor: Colors.background },
} as const;
