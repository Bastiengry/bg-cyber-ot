import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabIcon } from '@/components/tab-icon';
import { headerOptions } from '@/constants/navigation';
import { Colors } from '@/constants/theme';

/** Hauteur utile de la barre d'onglets, hors zone système. */
const TAB_BAR_HEIGHT = 58;

/**
 * Barre d'onglets : Accueil, Cours, Ateliers, Menu. Cours et Ateliers ont
 * chacun leur pile de navigation, si bien que la barre reste visible dans un
 * module, un quiz ou un atelier.
 */
export default function TabsLayout() {
  // La hauteur étant imposée, l'encart système (barre de gestes ou boutons
  // Android) doit être ajouté : sinon il recouvre les onglets.
  const { bottom } = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        ...headerOptions,
        tabBarStyle: {
          backgroundColor: Colors.card,
          borderTopColor: Colors.border,
          height: TAB_BAR_HEIGHT + bottom,
          paddingBottom: bottom,
          paddingTop: 4,
        },
        tabBarLabelPosition: 'below-icon',
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: Colors.text,
        tabBarInactiveTintColor: Colors.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'BG Cyber OT', tabBarLabel: 'Accueil', tabBarIcon: (p) => <TabIcon name="accueil" {...p} /> }}
      />
      <Tabs.Screen
        name="(cours)"
        options={{ title: 'Cours', headerShown: false, tabBarIcon: (p) => <TabIcon name="cours" {...p} /> }}
      />
      <Tabs.Screen
        name="(ateliers)"
        options={{ title: 'Ateliers', headerShown: false, tabBarIcon: (p) => <TabIcon name="ateliers" {...p} /> }}
      />
      <Tabs.Screen
        name="menu"
        options={{ title: 'Menu', tabBarIcon: (p) => <TabIcon name="menu" {...p} /> }}
      />
    </Tabs>
  );
}
