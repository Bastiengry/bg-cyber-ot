import { Stack } from 'expo-router';
import { stackOptions } from '@/constants/navigation';

/** La liste des cours reste sous un module ouvert depuis un autre onglet. */
export const unstable_settings = { anchor: 'cours' };

/** Pile de l'onglet Cours : liste, module, quiz, examen, glossaire. */
export default function CoursLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="cours" options={{ title: 'Cours' }} />
      <Stack.Screen name="module/[id]" options={{ title: 'Module' }} />
      <Stack.Screen name="quiz/[id]" options={{ title: 'Quiz' }} />
      <Stack.Screen name="examen/[id]" options={{ title: 'Examen' }} />
      <Stack.Screen name="glossaire" options={{ title: 'Glossaire' }} />
    </Stack>
  );
}
