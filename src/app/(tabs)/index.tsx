import { router } from 'expo-router';
import { Text, View, StyleSheet } from 'react-native';
import { Colors, Spacing } from '@/constants/theme';
import { Card, ProgressBar, Screen, Title } from '@/components/ui';
import { COURSE_MODULES } from '@/data/courses';
import { LABS } from '@/data/labs-registry';
import { isPassingScore, useProgress } from '@/lib/progress';

/**
 * Tableau de bord (onglet Accueil) : progression globale, reprise du
 * parcours là où l'apprenant s'est arrêté (cours puis atelier). Les listes
 * complètes sont dans les onglets Cours et Ateliers.
 */
export default function Home() {
  const { totals, isLabDone, isLessonDone, state } = useProgress();

  // Reprise : d'abord le premier module avec une leçon non lue, sinon le
  // premier module dont le quiz n'est pas encore validé.
  const unreadModule = COURSE_MODULES.find((m) => m.lessons.some((l) => !isLessonDone(l.id)));
  const quizModule = unreadModule
    ? undefined
    : COURSE_MODULES.find((m) => !isPassingScore(state.quizScores[m.id]));
  const doneInNext = unreadModule ? unreadModule.lessons.filter((l) => isLessonDone(l.id)).length : 0;

  const nextLab = LABS.find((l) => !isLabDone(l.id));

  return (
    <Screen indicator>
      <Title subtitle="Entraînement réaliste à la cybersécurité industrielle (OT)">
        Tableau de bord
      </Title>

      <Card style={styles.hero}>
        <Text style={styles.heroLabel}>Progression globale</Text>
        <Text style={styles.heroValue}>{totals.overallPct}%</Text>
        <ProgressBar pct={totals.overallPct} />
        <View style={styles.statsRow}>
          <Stat label="Leçons" value={`${totals.lessonsDone}/${totals.lessonsTotal}`} />
          <Stat label="Quiz réussis" value={`${totals.quizPassed}/${totals.quizTotal}`} />
          <Stat label="Ateliers" value={`${totals.labsDone}/${totals.labsTotal}`} />
        </View>
      </Card>

      <Text style={[styles.section, { marginTop: 0 }]}>Reprendre</Text>
      <View style={styles.list}>
      {unreadModule ? (
        <Card onPress={() => router.push({ pathname: '/module/[id]', params: { id: unreadModule.id } }, { withAnchor: true })}>
          <View style={styles.row}>
            <Text style={styles.emoji}>{unreadModule.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Continuer : {unreadModule.title}</Text>
              <Text style={styles.cardSub}>
                Leçon {doneInNext + 1} / {unreadModule.lessons.length}
              </Text>
            </View>
            <Text style={styles.chevron}>→</Text>
          </View>
        </Card>
      ) : quizModule ? (
        <Card onPress={() => router.push({ pathname: '/quiz/[id]', params: { id: quizModule.id } }, { withAnchor: true })}>
          <View style={styles.row}>
            <Text style={styles.emoji}>{quizModule.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Valider : {quizModule.title}</Text>
              <Text style={styles.cardSub}>Toutes les leçons sont lues · quiz à réussir (80 %)</Text>
            </View>
            <Text style={styles.chevron}>→</Text>
          </View>
        </Card>
      ) : (
        <Card style={{ borderColor: Colors.accent }}>
          <Text style={styles.cardTitle}>🎓 Programme terminé</Text>
          <Text style={styles.cardSub}>Toutes les leçons sont lues et tous les quiz validés.</Text>
        </Card>
      )}

      {nextLab ? (
        <Card onPress={() => router.push({ pathname: '/lab/[id]', params: { id: nextLab.id } }, { withAnchor: true })}>
          <View style={styles.row}>
            <Text style={styles.emoji}>{nextLab.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Prochain atelier : {nextLab.title}</Text>
              <Text style={styles.cardSub}>{nextLab.subtitle}</Text>
            </View>
            <Text style={styles.chevron}>→</Text>
          </View>
        </Card>
      ) : (
        <Card style={{ borderColor: Colors.accent }}>
          <Text style={styles.cardTitle}>🏅 Tous les ateliers sont terminés</Text>
          <Text style={styles.cardSub}>Vous pouvez les rejouer depuis l’onglet Ateliers.</Text>
        </Card>
      )}
      </View>

      <Text style={styles.section}>Comment progresser</Text>
      <Card style={{ opacity: 0.9 }}>
        <Text style={styles.bodyText}>
          1. Lisez les modules de cours, leçon par leçon.{'\n'}
          2. Validez chaque module par son quiz (80 % de bonnes réponses).{'\n'}
          3. Faites les ateliers pratiques : ils reprennent des situations réelles
          (écriture Modbus non autorisée, pivot IT→OT, incident Danfoss, analyse de logs,
          segmentation).{'\n'}
          4. Votre progression est enregistrée sur l’appareil.
        </Text>
      </Card>
    </Screen>
  );
}

/** Compteur « valeur / libellé » du bloc de progression. */
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginBottom: Spacing.lg,
    backgroundColor: Colors.cardAlt,
    borderColor: Colors.border,
  },
  heroLabel: {
    color: Colors.muted,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroValue: {
    color: Colors.text,
    fontSize: 34,
    fontWeight: '800',
    marginVertical: 6,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: Spacing.lg,
  },
  statValue: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  statLabel: {
    color: Colors.muted,
    fontSize: 12,
    marginTop: 2,
  },
  section: {
    color: Colors.muted,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  list: {
    gap: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  emoji: {
    fontSize: 26,
  },
  cardTitle: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  cardSub: {
    color: Colors.muted,
    fontSize: 13,
  },
  chevron: {
    color: Colors.accent,
    fontSize: 20,
    fontWeight: '800',
  },
  bodyText: {
    color: Colors.muted,
    fontSize: 14,
    lineHeight: 21,
  },
});
