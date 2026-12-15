import { Stack, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { Text } from 'react-native';
import { Card, Screen } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { LABS } from '@/data/labs-registry';
import { getLabEntry } from '@/labs';
import type { LabResult } from '@/lib/labs';
import { labScoreKey, useProgress } from '@/lib/progress';

/**
 * Écran d'un atelier (`/lab/[id]`) : monte le composant enregistré pour `id`
 * et reporte sa fin dans la progression (atelier terminé, plus le score pour
 * un atelier noté).
 */
export default function LabScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { markLabDone, saveQuizScore } = useProgress();
  const entry = getLabEntry(id);
  const meta = LABS.find((l) => l.id === id);

  // Callbacks stables : les ateliers déclenchent onCompleted depuis un effet
  // qui en dépend, une fonction recréée à chaque rendu le relancerait.
  const onCompleted = useCallback(() => {
    if (id) markLabDone(id);
  }, [id, markLabDone]);

  const onComplete = useCallback(
    (result: LabResult) => {
      if (!id) return;
      markLabDone(id);
      saveQuizScore(labScoreKey(id), result);
    },
    [id, markLabDone, saveQuizScore],
  );

  if (!entry) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Atelier introuvable' }} />
        <Card>
          <Text style={{ color: Colors.text, fontWeight: '700' }}>Atelier introuvable</Text>
          <Text style={{ color: Colors.muted, marginTop: Spacing.sm }}>
            Ateliers disponibles : {LABS.map((l) => l.id).join(', ')}.
          </Text>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: meta?.title ?? 'Atelier' }} />
      {entry.kind === 'scored' ? (
        <entry.Component onComplete={onComplete} />
      ) : (
        <entry.Component onCompleted={onCompleted} />
      )}
    </Screen>
  );
}
