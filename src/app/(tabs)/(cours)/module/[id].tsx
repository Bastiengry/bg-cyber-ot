import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LayerDiagram } from '@/components/layer-diagram';
import { Card, Pill, PrimaryButton, Screen } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { COURSE_MODULES } from '@/data/courses';
import { exportCourseDoc, exportCoursePdf } from '@/lib/export';
import { isPassingScore, useProgress } from '@/lib/progress';

/** Ton de la pastille de niveau d'un module. */
const LEVEL_TONE = {
  'Débutant': 'accent',
  'Intermédiaire': 'blue',
  'Avancé': 'amber',
} as const;

/**
 * Écran d'un module de cours (`/module/[id]`) : leçons à valider une par une,
 * export PDF/Word du module et accès au quiz.
 */
export default function ModuleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const mod = COURSE_MODULES.find((m) => m.id === id);
  const { isLessonDone, markLessonDone, isQuizDone, state } = useProgress();
  const [busy, setBusy] = useState<'pdf' | 'doc' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runExport = async (kind: 'pdf' | 'doc') => {
    if (!mod) return;
    setBusy(kind);
    setError(null);
    try {
      await (kind === 'pdf' ? exportCoursePdf(mod.id) : exportCourseDoc(mod.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Export impossible sur cet appareil');
    } finally {
      setBusy(null);
    }
  };

  if (!mod) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Module introuvable' }} />
        <Card>
          <Text style={styles.lessonTitle}>Module introuvable</Text>
        </Card>
      </Screen>
    );
  }

  const allLessonsDone = mod.lessons.every((l) => isLessonDone(l.id));
  const doneCount = mod.lessons.filter((l) => isLessonDone(l.id)).length;
  const quiz = state.quizScores[mod.id];
  const quizPassed = isPassingScore(quiz);

  return (
    <Screen>
      <Stack.Screen options={{ title: mod.title }} />
      <Text style={styles.emoji}>{mod.emoji}</Text>
      <Text style={styles.moduleTitle}>{mod.title}</Text>
      <Text style={styles.moduleSub}>{mod.subtitle}</Text>
      <View style={styles.pillRow}>
        <Pill label={mod.level} tone={LEVEL_TONE[mod.level]} />
        <Pill label={`${doneCount}/${mod.lessons.length} leçons lues`} tone={allLessonsDone ? 'accent' : 'neutral'} />
      </View>

      <Card style={{ marginBottom: Spacing.lg }}>
        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
          <PrimaryButton label={busy === 'pdf' ? 'Génération…' : 'Module en PDF'} tone="blue" disabled={busy !== null} onPress={() => runExport('pdf')} style={{ flex: 1 }} />
          <PrimaryButton label={busy === 'doc' ? 'Génération…' : 'Module en Word'} tone="accent" disabled={busy !== null} onPress={() => runExport('doc')} style={{ flex: 1 }} />
        </View>
        <Text style={styles.exportHint}>Pour tout le cours en un seul document : onglet Cours → « Exporter le cours complet ».</Text>
        {error && <Text style={styles.exportError}>{error}</Text>}
      </Card>

      <View style={styles.lessonsList}>
        {mod.lessons.map((lesson, i) => {
          const done = isLessonDone(lesson.id);
          return (
            <Card key={lesson.id} style={done ? styles.doneCard : undefined}>
              <Text style={styles.lessonIndex}>
                LEÇON {i + 1} {done ? '· vue' : `· ${lesson.duration}`}
              </Text>
              <Text style={styles.lessonTitle}>{lesson.title}</Text>
              {lesson.diagram && <LayerDiagram diagram={lesson.diagram} />}
              {lesson.body.map((p, j) => (
                <Text key={j} style={styles.paragraph}>
                  {p}
                </Text>
              ))}
              <View style={styles.keyBox}>
                <Text style={styles.keyTitle}>À retenir</Text>
                {lesson.keyPoints.map((k, j) => (
                  <Text key={j} style={styles.keyPoint}>
                    ✔ {k}
                  </Text>
                ))}
              </View>
              {!done && (
                <PrimaryButton label="Leçon lue et comprise" onPress={() => markLessonDone(lesson.id)} />
              )}
            </Card>
          );
        })}
      </View>

      <Card style={{ alignItems: 'center' }}>
        <Text style={styles.ctaTitle}>
          {quiz
            ? `Meilleur score : ${quiz.correct}/${quiz.total}${quizPassed ? ' · validé ✅' : ' · objectif 80 %'}`
            : allLessonsDone ? 'Toutes les leçons sont lues' : 'Terminez les leçons, puis validez vos acquis'}
        </Text>
        <PrimaryButton
          label={isQuizDone(mod.id) ? 'Refaire le quiz' : 'Passer le quiz'}
          tone={allLessonsDone ? 'accent' : 'blue'}
          onPress={() => router.push({ pathname: '/quiz/[id]', params: { id: mod.id } })}
          style={{ alignSelf: 'stretch', marginTop: Spacing.md }}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  emoji: { fontSize: 34 },
  moduleTitle: { color: Colors.text, fontSize: 24, fontWeight: '800', marginTop: Spacing.sm },
  moduleSub: { color: Colors.muted, fontSize: 14, marginTop: 4 },
  pillRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md, marginBottom: Spacing.lg },
  lessonsList: { gap: Spacing.md, marginBottom: Spacing.lg },
  exportError: { color: Colors.red, fontSize: 12, marginTop: Spacing.sm },
  exportHint: { color: Colors.muted, fontSize: 12, marginTop: Spacing.sm },
  doneCard: { borderColor: Colors.accent },
  lessonIndex: {
    color: Colors.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  lessonTitle: { color: Colors.text, fontSize: 18, fontWeight: '800', marginBottom: Spacing.sm },
  paragraph: { color: Colors.text, fontSize: 15, lineHeight: 23, marginBottom: Spacing.md },
  keyBox: {
    backgroundColor: Colors.cardAlt,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  keyTitle: { color: Colors.accent, fontWeight: '800', fontSize: 13, marginBottom: 6 },
  keyPoint: { color: Colors.text, fontSize: 14, lineHeight: 21 },
  ctaTitle: { color: Colors.muted, fontSize: 14, textAlign: 'center' },
});
