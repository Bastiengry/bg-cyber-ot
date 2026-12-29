import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, Pill, PrimaryButton, ProgressBar, Screen, Title } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { EXAMS, type Exam } from '@/data/exams';
import { drawExam, examScoreKey, examSize, formatRemaining, gradeExam, type ExamQuestion, type ExamResult } from '@/lib/exam';
import { useProgress } from '@/lib/progress';

/** Épreuve en cours : sujet tiré et heure de fin (ms). */
type Session = { questions: ExamQuestion[]; deadline: number };

/**
 * Examen blanc (`/examen/[id]`) : chronométré, sans correction avant la fin.
 * L'heure de fin est fixe : mettre l'application en arrière-plan n'arrête pas
 * le chronomètre. Seul le meilleur score est conservé.
 */
export default function ExamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exam = EXAMS.find((e) => e.id === id);
  if (!exam) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Examen' }} />
        <Card>
          <Text style={styles.question}>Examen introuvable</Text>
        </Card>
      </Screen>
    );
  }
  return <ExamRunner key={exam.id} exam={exam} />;
}

function ExamRunner({ exam }: { exam: Exam }) {
  const { saveQuizScore, state } = useProgress();
  const [session, setSession] = useState<Session | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [result, setResult] = useState<ExamResult | null>(null);
  const best = state.quizScores[examScoreKey(exam.id)];
  const header = <Stack.Screen options={{ title: exam.title }} />;

  function start() {
    const questions = drawExam(exam);
    setAnswers(questions.map(() => null));
    setResult(null);
    setSession({ questions, deadline: Date.now() + exam.minutes * 60_000 });
  }

  function finish() {
    if (!session || result) return;
    const graded = gradeExam(exam, session.questions, answers);
    saveQuizScore(examScoreKey(exam.id), { correct: graded.correct, total: graded.total });
    setResult(graded);
  }

  if (!session) {
    return (
      <Screen>
        {header}
        <Title subtitle={exam.subtitle}>{exam.title}</Title>
        <Card>
          <Text style={styles.text}>
            {`${examSize(exam)} questions en ${exam.minutes} minutes. Objectif : ${Math.round(exam.passRatio * 100)} %.`}
          </Text>
          <Text style={[styles.text, styles.gap]}>
            Aucune correction avant la fin. Vous pouvez revenir sur vos réponses. Une question sans réponse compte comme fausse, et quitter l’écran abandonne l’épreuve.
          </Text>
          <Text style={[styles.note, styles.gap]}>{exam.formatNote} Les questions sont originales : ce ne sont pas celles de l’examen officiel.</Text>
          {best && <Text style={[styles.text, styles.gap]}>{`Meilleur score : ${best.correct}/${best.total}`}</Text>}
          <PrimaryButton label="Commencer l’examen" onPress={start} style={{ marginTop: Spacing.lg }} />
        </Card>
        <Text style={styles.section}>THÈMES</Text>
        {exam.themes.map((t) => (
          <Text key={t.title} style={styles.text}>{`• ${t.title} : ${t.count} questions`}</Text>
        ))}
      </Screen>
    );
  }

  if (result) {
    return (
      <Screen>
        {header}
        <ExamReport exam={exam} questions={session.questions} answers={answers} result={result} onRestart={start} />
      </Screen>
    );
  }

  return (
    <Screen>
      {header}
      <ExamPaper
        session={session}
        answers={answers}
        onAnswer={(i, option) => setAnswers((prev) => prev.map((a, j) => (j === i ? option : a)))}
        onFinish={finish}
      />
    </Screen>
  );
}

function ExamPaper({ session, answers, onAnswer, onFinish }: {
  session: Session;
  answers: (number | null)[];
  onAnswer: (index: number, option: number) => void;
  onFinish: () => void;
}) {
  const { questions, deadline } = session;
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [confirming, setConfirming] = useState(false);

  // Le minuteur appelle toujours la dernière version de onFinish : sinon il
  // corrigerait les réponses connues à l'ouverture de l'épreuve.
  const finishRef = useRef(onFinish);
  useEffect(() => {
    finishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    const tick = () => {
      const left = deadline - Date.now();
      setRemaining(left);
      if (left <= 0) {
        clearInterval(timer);
        finishRef.current();
      }
    };
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  const { question, order } = questions[index];
  const unanswered = answers.filter((a) => a === null).length;
  const isLast = index + 1 >= questions.length;
  const go = (i: number) => {
    setConfirming(false);
    setIndex(i);
  };

  return (
    <>
      <View style={styles.row}>
        <Text style={styles.counter}>
          QUESTION {index + 1} / {questions.length}
        </Text>
        {remaining !== null && (
          <Text style={[styles.timer, remaining < 5 * 60_000 && { color: Colors.red }]} accessibilityLabel={`Temps restant ${formatRemaining(remaining)}`}>
            {formatRemaining(remaining)}
          </Text>
        )}
      </View>
      <ProgressBar pct={((questions.length - unanswered) / questions.length) * 100} tone="blue" />

      <Card style={{ marginTop: Spacing.md }}>
        <Text style={styles.question}>{question.prompt}</Text>
        <View style={styles.options}>
          {order.map((i) => {
            const selected = answers[index] === i;
            return (
              <Pressable
                key={i}
                onPress={() => onAnswer(index, i)}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                style={[styles.option, selected && styles.optionSelected]}
              >
                <Text style={styles.optionText}>{question.options[i]}</Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <View style={[styles.row, styles.gap]}>
        <PrimaryButton label="Précédente" tone="blue" disabled={index === 0} onPress={() => go(index - 1)} style={{ flex: 1 }} />
        <PrimaryButton label="Suivante" tone="blue" disabled={isLast} onPress={() => go(index + 1)} style={{ flex: 1 }} />
      </View>
      {unanswered > 0 && (
        <PrimaryButton
          label={`Aller à une question sans réponse (${unanswered})`}
          tone="blue"
          onPress={() => {
            const after = answers.findIndex((a, i) => a === null && i > index);
            go(after >= 0 ? after : answers.indexOf(null));
          }}
          style={styles.gap}
        />
      )}
      {confirming ? (
        <Card style={[styles.gap, { borderColor: Colors.amber }]}>
          <Text style={styles.text}>
            {unanswered > 0 ? `Questions sans réponse : ${unanswered}. Elles compteront comme fausses.` : 'Toutes les questions ont une réponse.'}
          </Text>
          <PrimaryButton label="Rendre ma copie" tone="red" onPress={onFinish} style={styles.gap} />
        </Card>
      ) : (
        <PrimaryButton label="Terminer l’examen" onPress={() => setConfirming(true)} style={styles.gap} />
      )}
    </>
  );
}

function ExamReport({ exam, questions, answers, result, onRestart }: {
  exam: Exam;
  questions: ExamQuestion[];
  answers: (number | null)[];
  result: ExamResult;
  onRestart: () => void;
}) {
  const mistakes = questions.map((q, i) => ({ ...q, answer: answers[i] })).filter((q) => q.answer !== q.question.answerIndex);
  return (
    <>
      <Card style={{ alignItems: 'center' }}>
        <Text style={styles.score}>{`${result.correct}/${result.total}`}</Text>
        <Text style={styles.text}>
          {result.passed ? 'Objectif atteint.' : `Objectif : ${Math.round(exam.passRatio * 100)} %. Reprenez d’abord les thèmes les plus faibles.`}
        </Text>
        <PrimaryButton label="Nouveau sujet" tone="blue" onPress={onRestart} style={{ alignSelf: 'stretch', marginTop: Spacing.lg }} />
      </Card>

      <Text style={styles.section}>SCORE PAR THÈME</Text>
      {result.themes.map((t) => {
        const ok = t.total > 0 && t.correct / t.total >= exam.passRatio;
        return (
          <View key={t.title} style={styles.theme}>
            <View style={styles.row}>
              <Text style={[styles.text, { flex: 1 }]}>{t.title}</Text>
              <Pill label={`${t.correct}/${t.total}`} tone={ok ? 'accent' : 'amber'} />
            </View>
            <ProgressBar pct={(t.correct / t.total) * 100} tone={ok ? 'accent' : 'amber'} />
          </View>
        );
      })}

      {mistakes.length > 0 && <Text style={styles.section}>{`À REVOIR (${mistakes.length})`}</Text>}
      {mistakes.map(({ question, answer }) => (
        <Card key={question.id} style={{ marginBottom: Spacing.md }}>
          <Text style={styles.question}>{question.prompt}</Text>
          <Text style={[styles.text, styles.gap, { color: Colors.red }]}>
            {answer === null ? '✘ Sans réponse' : `✘ ${question.options[answer]}`}
          </Text>
          <Text style={[styles.text, { color: Colors.accent }]}>{`✔ ${question.options[question.answerIndex]}`}</Text>
          <Text style={[styles.text, styles.gap]}>{question.explanation}</Text>
        </Card>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  gap: { marginTop: Spacing.md },
  counter: { color: Colors.muted, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginVertical: Spacing.md },
  timer: { color: Colors.text, fontSize: 16, fontWeight: '800', fontVariant: ['tabular-nums'] },
  question: { color: Colors.text, fontSize: 16, fontWeight: '700', lineHeight: 24 },
  options: { gap: Spacing.sm, marginTop: Spacing.lg },
  option: {
    backgroundColor: Colors.cardAlt,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  optionSelected: { borderColor: Colors.blue, backgroundColor: 'rgba(76,158,235,0.15)' },
  optionText: { color: Colors.text, fontSize: 14, lineHeight: 20 },
  text: { color: Colors.text, fontSize: 14, lineHeight: 21 },
  note: { color: Colors.muted, fontSize: 13, lineHeight: 19 },
  section: { color: Colors.muted, fontSize: 12, fontWeight: '800', letterSpacing: 1, marginTop: Spacing.xl, marginBottom: Spacing.md },
  score: { color: Colors.text, fontSize: 34, fontWeight: '800', marginBottom: Spacing.sm },
  theme: { marginBottom: Spacing.md, gap: 6 },
});
