import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Card, PrimaryButton, Screen, Title } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { COURSE_MODULES } from '@/data/courses';
import { GLOSSARY } from '@/data/glossary';
import { LABS } from '@/data/labs-registry';
import { QUIZ_QUESTIONS } from '@/data/quizzes';
import { getAppName, getAppVersion } from '@/lib/app-info';

const LESSON_COUNT = COURSE_MODULES.reduce((n, m) => n + m.lessons.length, 0);

/** Onglet Menu : version de l'application et contenu embarqué. */
export default function Menu() {
  return (
    <Screen>
      <Title subtitle="Entraînement à la cybersécurité industrielle (OT)">{getAppName()}</Title>

      <Text style={styles.section}>À propos</Text>
      <Card>
        <Row label="Version" value={getAppVersion()} />
        <Row label="Modules de cours" value={String(COURSE_MODULES.length)} />
        <Row label="Leçons" value={String(LESSON_COUNT)} />
        <Row label="Questions de quiz" value={String(QUIZ_QUESTIONS.length)} />
        <Row label="Ateliers" value={String(LABS.length)} />
        <Row label="Termes du glossaire" value={String(GLOSSARY.length)} last />
      </Card>

      <PrimaryButton
        label="Ouvrir le glossaire"
        tone="blue"
        onPress={() => router.push('/glossaire', { withAnchor: true })}
        style={{ marginTop: Spacing.lg }}
      />

      <Text style={styles.note}>
        Contenu de formation, à employer dans un cadre légal et pédagogique uniquement. Votre
        progression est enregistrée sur cet appareil.
      </Text>
    </Screen>
  );
}

/** Ligne « libellé / valeur », lue d'un bloc par les lecteurs d'écran. */
function Row({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  return (
    <View accessible accessibilityLabel={`${label} : ${value}`} style={[styles.row, !last && styles.rowBorder]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    color: Colors.muted,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.md,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.md, paddingVertical: Spacing.md },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  label: { color: Colors.text, fontSize: 15 },
  value: { color: Colors.muted, fontSize: 15, fontWeight: '700' },
  note: { color: Colors.muted, fontSize: 13, lineHeight: 20, marginTop: Spacing.lg },
});
