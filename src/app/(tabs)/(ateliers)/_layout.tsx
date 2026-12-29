import { Stack } from 'expo-router';
import { stackOptions } from '@/constants/navigation';

/** La liste des ateliers reste sous un atelier ouvert depuis un autre onglet. */
export const unstable_settings = { anchor: 'ateliers' };

/** Pile de l'onglet Ateliers : liste, atelier. */
export default function AteliersLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="ateliers" options={{ title: 'Ateliers' }} />
      <Stack.Screen name="lab/[id]" options={{ title: 'Atelier' }} />
    </Stack>
  );
}
