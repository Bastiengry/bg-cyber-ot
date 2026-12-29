import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing } from '@/constants/theme';
import { Card, Pill, ProgressBar, PrimaryButton, Screen, Title } from '@/components/ui';
import { COURSE_MODULES } from '@/data/courses';
import { EXAMS } from '@/data/exams';
import { examScoreKey, examSize } from '@/lib/exam';
import { exportCourseDoc, exportCoursePdf } from '@/lib/export';
import { isPassingScore, useProgress } from '@/lib/progress';

const TOTAL_MODULES = COURSE_MODULES.length;
const TOTAL_LESSONS = COURSE_MODULES.reduce((n, m) => n + m.lessons.length, 0);

const LEVEL_TONE = {
  'Débutant': 'accent',
  'Intermédiaire': 'blue',
  'Avancé': 'amber',
} as const;

/**
 * Onglet Cours : liste des modules avec leur avancement et export du cours
 * complet en PDF ou Word.
 */
export default function Cours() {
  const { isLessonDone, isQuizDone, state } = useProgress();
  const [busy, setBusy] = useState<'pdf' | 'doc' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runExport = async (kind: 'pdf' | 'doc') => {
    setBusy(kind);
    setError(null);
    try {
      await (kind === 'pdf' ? exportCoursePdf() : exportCourseDoc());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Export impossible sur cet appareil');
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen>
      <Title subtitle="De zéro jusqu’aux situations d’incident réelles">Programme de formation</Title>

      <Card style={{ marginBottom: Spacing.lg }}>
        <Text style={styles.exportTitle}>{`Exporter le cours complet en un seul document (${TOTAL_MODULES} modules, ${TOTAL_LESSONS} leçons)`}</Text>
        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
          <PrimaryButton
            label={busy === 'pdf' ? 'Génération…' : 'PDF'}
            tone="blue"
            disabled={busy !== null}
            onPress={() => runExport('pdf')}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            label={busy === 'doc' ? 'Génération…' : 'Word (.doc)'}
            tone="accent"
            disabled={busy !== null}
            onPress={() => runExport('doc')}
            style={{ flex: 1 }}
          />
        </View>
        <Text style={styles.exportHint}>
          {Platform.OS === 'web'
            ? 'Génère un document lisible et imprimable, à enregistrer sur cet ordinateur.'
            : 'Génère un document lisible/imprimable : le fichier s’ouvre dans la feuille de partage du téléphone (enregistrer, e-mail, Drive…).'}
        </Text>
        {error && <Text style={styles.exportError}>{error}</Text>}
      </Card>

      <PrimaryButton
        label="Ouvrir le glossaire"
        tone="blue"
        onPress={() => router.push('/glossaire')}
        style={{ marginBottom: Spacing.lg }}
      />

      {EXAMS.map((exam) => {
        const best = state.quizScores[examScoreKey(exam.id)];
        return (
          <Card key={exam.id} onPress={() => router.push({ pathname: '/examen/[id]', params: { id: exam.id } })} style={styles.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
              <Text style={styles.emoji}>{exam.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.index}>EXAMEN BLANC</Text>
                <Text style={styles.title}>{exam.title}</Text>
                <Text style={styles.subtitle}>{`${examSize(exam)} questions · ${exam.minutes} min`}</Text>
              </View>
              {best && (
                <Pill label={`${best.correct}/${best.total}`} tone={best.correct / best.total >= exam.passRatio ? 'accent' : 'amber'} />
              )}
            </View>
          </Card>
        );
      })}

      {COURSE_MODULES.map((mod, index) => {
        const doneCount = mod.lessons.filter((l) => isLessonDone(l.id)).length;
        const pct = mod.lessons.length ? Math.round((doneCount / mod.lessons.length) * 100) : 0;
        const quiz = state.quizScores[mod.id];
        return (
          <Card key={mod.id} onPress={() => router.push({ pathname: '/module/[id]', params: { id: mod.id } })} style={styles.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
              <Text style={styles.emoji}>{mod.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.index}>MODULE {index + 1}</Text>
                <Text style={styles.title}>{mod.title}</Text>
                <Text style={styles.subtitle}>{mod.subtitle}</Text>
              </View>
              {isQuizDone(mod.id) && quiz ? (
                <Pill label={`${quiz.correct}/${quiz.total}`} tone={isPassingScore(quiz) ? 'accent' : 'amber'} />
              ) : (
                <Pill label={mod.level} tone={LEVEL_TONE[mod.level]} />
              )}
            </View>
            <View style={{ marginTop: Spacing.md, gap: 6 }}>
              <ProgressBar pct={pct} tone={pct === 100 ? 'accent' : 'blue'} />
              <Text style={styles.progressText}>
                {doneCount}/{mod.lessons.length} leçons{quiz ? ` · quiz ${quiz.correct}/${quiz.total}` : ''}
              </Text>
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  exportTitle: { color: Colors.text, fontWeight: '800', fontSize: 14, marginBottom: Spacing.md },
  exportHint: { color: Colors.muted, fontSize: 12, lineHeight: 17, marginTop: Spacing.sm },
  exportError: { color: Colors.red, fontSize: 12, marginTop: Spacing.sm },
  card: {
    marginBottom: Spacing.md,
  },
  index: {
    color: Colors.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  title: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  subtitle: {
    color: Colors.muted,
    fontSize: 13,
    marginTop: 2,
  },
  emoji: {
    fontSize: 26,
  },
  progressText: {
    color: Colors.muted,
    fontSize: 12,
  },
});
