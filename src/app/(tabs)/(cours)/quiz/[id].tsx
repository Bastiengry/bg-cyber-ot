import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle, type TextStyle } from 'react-native';
import { Card, PrimaryButton, ProgressBar, Screen } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { COURSE_MODULES } from '@/data/courses';
import { QUIZ_QUESTIONS } from '@/data/quizzes';
import { isPassed } from '@/lib/labs';
import { shuffledIndices } from '@/lib/random';
import { useProgress } from '@/lib/progress';

/**
 * Quiz de fin de module (`/quiz/[id]`) : une question à la fois. On choisit
 * une réponse (modifiable avant validation), on valide avec le bouton, puis
 * correction avec explication, et score final. Seul le meilleur score est
 * conservé dans la progression.
 */
export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const mod = COURSE_MODULES.find((m) => m.id === id);
  const questions = useMemo(() => QUIZ_QUESTIONS.filter((q) => q.moduleId === id), [id]);
  const { saveQuizScore } = useProgress();
  // Ordre des options mélangé par question (et à chaque nouvelle tentative) :
  // dans la banque, la bonne réponse est très souvent la 2e option.
  const [orders, setOrders] = useState(() => questions.map((q) => shuffledIndices(q.options.length)));

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  // Garde synchrone contre le double appui sur « Valider » / « Suivante » :
  // l'état de la closure n'est mis à jour qu'au rendu suivant, un second
  // appui compterait deux fois.
  const locked = useRef(false);

  if (!mod || questions.length === 0) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Quiz' }} />
        <Card>
          <Text style={styles.question}>Quiz introuvable</Text>
        </Card>
      </Screen>
    );
  }

  const question = questions[index];
  const answered = selected !== null;
  const isCorrect = selected === question.answerIndex;
  const isLast = index + 1 >= questions.length;
  const header = <Stack.Screen options={{ title: `Quiz — ${mod.title}` }} />;

  // Phase 1 : la sélection est libre (et modifiable) tant qu'on n'a pas validé.
  function select(option: number) {
    if (revealed) return;
    setSelected(option);
  }

  // Phase 2 : le bouton « Valider ma réponse » révèle la correction et compte
  // le point une seule fois.
  function validate() {
    if (selected === null || revealed || locked.current) return;
    locked.current = true;
    setRevealed(true);
    if (selected === question.answerIndex) setCorrectCount((c) => c + 1);
  }

  function next() {
    if (!revealed || !locked.current) return;
    locked.current = false;
    if (!isLast) {
      setIndex(index + 1);
      setSelected(null);
      setRevealed(false);
      return;
    }
    const score = { correct: correctCount, total: questions.length };
    saveQuizScore(questions[0].moduleId, score);
    setFinished(true);
  }

  function restart() {
    locked.current = false;
    setOrders(questions.map((q) => shuffledIndices(q.options.length)));
    setIndex(0);
    setSelected(null);
    setRevealed(false);
    setCorrectCount(0);
    setFinished(false);
  }

  if (finished) {
    const passed = isPassed(correctCount, questions.length);
    return (
      <Screen>
        {header}
        <Card style={{ alignItems: 'center', marginTop: Spacing.xl }}>
          <Text style={{ fontSize: 44 }}>{passed ? '✅' : '📖'}</Text>
          <Text style={styles.scoreBig}>{correctCount}/{questions.length}</Text>
          <Text style={styles.scoreText}>
            {passed
              ? 'Validé — vous maîtrisez ce module.'
              : 'Revoyez les leçons « À retenir » puis retentez le quiz : objectif 80%.'}
          </Text>
          <PrimaryButton label="Refaire le quiz" tone="blue" onPress={restart} style={{ alignSelf: 'stretch', marginTop: Spacing.lg }} />
          <PrimaryButton
            label={passed ? 'Atelier pratique' : 'Retour au module'}
            onPress={() =>
              passed
                ? router.push('/ateliers')
                : router.dismissTo({ pathname: '/module/[id]', params: { id: mod.id } })
            }
            style={{ alignSelf: 'stretch', marginTop: Spacing.sm }}
          />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      {header}
      <ProgressBar pct={((index + (answered ? 1 : 0)) / questions.length) * 100} tone="blue" />
      <Text style={styles.counter}>
        QUESTION {index + 1} / {questions.length}
      </Text>

      <Card>
        <Text style={styles.question}>{question.prompt}</Text>
        <View style={styles.options}>
          {(orders[index] ?? question.options.map((_, i) => i)).map((i) => {
            const opt = question.options[i];
            // Les styles « correct / faux » complètent le style de base au lieu
            // de le remplacer : sinon l'option perd marge, bordure et arrondi.
            let style: StyleProp<ViewStyle> = styles.option;
            let text: StyleProp<TextStyle> = styles.optionText;
            if (revealed) {
              if (i === question.answerIndex) {
                style = [styles.option, styles.optionCorrect];
                text = [styles.optionText, styles.optionCorrectText];
              } else if (i === selected) {
                style = [styles.option, styles.optionWrong];
                text = [styles.optionText, styles.optionWrongText];
              }
            } else if (i === selected) {
              style = [styles.option, styles.optionSelected];
              text = [styles.optionText, styles.optionSelectedText];
            }
            return (
              <Pressable
                key={i}
                onPress={() => select(i)}
                disabled={revealed}
                accessibilityRole="button"
                accessibilityState={{ disabled: revealed, selected: i === selected }}
                style={style}
              >
                <Text style={text}>{opt}</Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {revealed && (
        <Card style={{ borderColor: isCorrect ? Colors.accent : Colors.red }}>
          <Text
            accessibilityLiveRegion="polite"
            style={{ color: isCorrect ? Colors.accent : Colors.red, fontWeight: '800', marginBottom: 6 }}
          >
            {isCorrect ? '✔ Bonne réponse' : '✘ Réponse incorrecte'}
          </Text>
          <Text style={styles.explanation}>{question.explanation}</Text>
        </Card>
      )}

      <PrimaryButton
        label={!revealed ? 'Valider ma réponse' : isLast ? 'Voir mon résultat' : 'Question suivante'}
        onPress={revealed ? next : validate}
        disabled={!revealed && !answered}
        style={{ marginTop: Spacing.md }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  counter: {
    color: Colors.muted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  question: { color: Colors.text, fontSize: 17, fontWeight: '700', lineHeight: 25 },
  options: { gap: Spacing.sm, marginTop: Spacing.lg },
  option: {
    backgroundColor: Colors.cardAlt,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  optionText: { color: Colors.text, fontSize: 14, lineHeight: 20 },
  optionSelected: { borderColor: Colors.blue, backgroundColor: 'rgba(59,130,246,0.15)' },
  optionSelectedText: { color: Colors.blue, fontWeight: '700' },
  optionCorrect: { borderColor: Colors.accent, backgroundColor: 'rgba(57,217,138,0.12)' },
  optionCorrectText: { color: Colors.accent, fontWeight: '700' },
  optionWrong: { borderColor: Colors.red, backgroundColor: 'rgba(242,69,92,0.12)' },
  optionWrongText: { color: Colors.red, fontWeight: '700' },
  explanation: { color: Colors.text, fontSize: 14, lineHeight: 21 },
  scoreBig: { color: Colors.text, fontSize: 34, fontWeight: '800', marginVertical: Spacing.sm },
  scoreText: { color: Colors.muted, fontSize: 14, textAlign: 'center', lineHeight: 21 },
});
