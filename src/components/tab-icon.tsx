import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { StyleSheet, View, type ColorValue } from 'react-native';
import { Colors } from '@/constants/theme';

/** Onglets de la barre du bas. */
export type TabName = 'accueil' | 'cours' | 'ateliers' | 'menu';

const SYMBOLS: Record<TabName, SymbolViewProps['name']> = {
  accueil: { ios: 'house.fill', android: 'home', web: 'home' },
  cours: { ios: 'book.fill', android: 'menu_book', web: 'menu_book' },
  ateliers: { ios: 'flask.fill', android: 'science', web: 'science' },
  menu: { ios: 'line.3.horizontal', android: 'menu', web: 'menu' },
};

/** Icône d'un onglet, surmontée d'un trait quand l'onglet est actif. */
export function TabIcon({ name, focused, color }: { name: TabName; focused: boolean; color: ColorValue }) {
  return (
    <View style={styles.box}>
      {focused && <View testID={`tab-actif-${name}`} style={styles.indicator} />}
      <SymbolView name={SYMBOLS[name]} size={24} tintColor={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 64, alignItems: 'center', justifyContent: 'center' },
  indicator: {
    position: 'absolute',
    top: -9,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: Colors.text,
  },
});
