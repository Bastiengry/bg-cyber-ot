import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, PrimaryButton, ProgressBar } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { isPassed, type LabResult } from '@/lib/labs';
import { shuffledIndices } from '@/lib/random';

/** Cas à résoudre : des éléments (trame, journal, contexte), une question, une seule bonne réponse. */
export type LabCase = {
  id: string;
  title: string;
  context: string;
  /** Lignes affichées en chasse fixe : octets, journaux, configuration. */
  evidence?: string[];
  options: string[];
  answerIndex: number;
  why: string;
};

type Props = {
  cases: LabCase[];
  /** Nom d'un cas, au singulier : « Trame », « Question »… */
  unit: string;
  passedNote: string;
  failedNote: string;
  onComplete: (result: LabResult) => void;
};

/**
 * Moteur commun des ateliers notés par étude de cas : options mélangées,
 * correction immédiate, puis score. `onComplete` reçoit le score une fois par
 * passage.
 */
export default function CaseLab({ cases, unit, passedNote, failedNote, onComplete }: Props) {
  const drawOrders = () => cases.map((c) => shuffledIndices(c.options.length));
  const [orders, setOrders] = useState(drawOrders);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);
  /** Correction révélée (après validation) ; avant, la sélection reste modifiable. */
  const [revealed, setRevealed] = useState(false);
  // Gardes synchrones contre le double appui : l'état de la closure est périmé
  // jusqu'au rendu suivant.
  const answeredRef = useRef(false);
  const reportedRef = useRef(false);

  const total = cases.length;
  const item = cases[index];
  const answered = choice !== null;
  const isLast = index + 1 >= total;

  // Phase 1 : la sélection est libre (modifiable) tant qu'elle n'est pas validée.
  function choose(option: number) {
    if (answeredRef.current) return;
    setChoice(option);
  }

  // Phase 2 : « Valider mon choix » révèle la correction et compte le point.
  function validate() {
    if (choice === null || answeredRef.current) return;
    answeredRef.current = true;
    setRevealed(true);
    if (choice === item.answerIndex) setCorrect((c) => c + 1);
  }

  function next() {
    if (!answeredRef.current || reportedRef.current) return;
    if (!isLast) {
      answeredRef.current = false;
      setIndex(index + 1);
      setChoice(null);
      setRevealed(false);
      return;
    }
    reportedRef.current = true;
    setFinished(true);
    onComplete({ correct, total });
  }

  function restart() {
    answeredRef.current = false;
    reportedRef.current = false;
    setRevealed(false);
    setOrders(drawOrders());
    setIndex(0);
    setChoice(null);
    setCorrect(0);
    setFinished(false);
  }

  if (finished) {
    const passed = isPassed(correct, total);
    return (
      <Card style={{ alignItems: 'center' }}>
        <Text style={{ fontSize: 44 }}>{passed ? '✅' : '📚'}</Text>
        <Text style={styles.scoreBig}>
          {correct}/{total}
        </Text>
        <Text style={styles.scoreText}>{passed ? passedNote : `Objectif 80 %. ${failedNote}`}</Text>
        <PrimaryButton label="Refaire" tone="blue" onPress={restart} style={{ alignSelf: 'stretch', marginTop: Spacing.lg }} />
      </Card>
    );
  }

  const isCorrect = choice === item.answerIndex;

  return (
    <View style={{ gap: Spacing.md }}>
      <ProgressBar pct={((index + (answered ? 1 : 0)) / total) * 100} tone="blue" />
      <Text style={styles.counter}>
        {unit.toUpperCase()} {index + 1} / {total}
      </Text>
      <Card>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.context}>{item.context}</Text>
        {item.evidence && (
          <ScrollView horizontal style={styles.evidence} contentContainerStyle={styles.evidenceContent}>
            <Text style={styles.mono} selectable>
              {item.evidence.join('\n')}
            </Text>
          </ScrollView>
        )}
        <View style={styles.options}>
          {orders[index].map((i) => {
            const good = revealed && i === item.answerIndex;
            const bad = revealed && !good && i === choice;
            const selected = !revealed && i === choice;
            return (
              <Pressable
                key={i}
                onPress={() => choose(i)}
                disabled={revealed}
                accessibilityRole="button"
                accessibilityState={{ disabled: revealed, selected: i === choice }}
                style={[styles.option, good && styles.optionGood, bad && styles.optionBad, selected && styles.optionSelected]}
              >
                <Text style={[styles.optionText, good && { color: Colors.accent }, bad && { color: Colors.red }]}>
                  {item.options[i]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {revealed && (
        <Card style={{ borderColor: isCorrect ? Colors.accent : Colors.red }}>
          <Text style={{ color: isCorrect ? Colors.accent : Colors.red, fontWeight: '800', marginBottom: 6 }}>
            {isCorrect ? '✔ Correct' : '✘ À revoir'}
          </Text>
          <Text style={styles.why}>{item.why}</Text>
        </Card>
      )}

      <PrimaryButton
        label={!revealed ? 'Valider mon choix' : isLast ? 'Voir mon résultat' : `${unit} suivante`}
        onPress={revealed ? next : validate}
        disabled={!revealed && choice === null}
        style={{ marginBottom: Spacing.xl }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  counter: { color: Colors.muted, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  title: { color: Colors.text, fontSize: 17, fontWeight: '700', lineHeight: 24 },
  context: { color: Colors.muted, fontSize: 14, lineHeight: 21, marginTop: 6 },
  evidence: {
    backgroundColor: '#0B0F14',
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: Spacing.md,
  },
  evidenceContent: { padding: Spacing.sm },
  mono: { color: Colors.accent, fontSize: 12, lineHeight: 18, fontFamily: 'monospace' },
  options: { gap: Spacing.sm, marginTop: Spacing.lg },
  option: {
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.cardAlt,
  },
  optionSelected: { borderColor: Colors.blue, backgroundColor: 'rgba(59,130,246,0.15)' },
  optionGood: { borderColor: Colors.accent, backgroundColor: 'rgba(57,217,138,0.12)' },
  optionBad: { borderColor: Colors.red, backgroundColor: 'rgba(242,69,92,0.12)' },
  optionText: { color: Colors.text, fontSize: 14, lineHeight: 20 },
  why: { color: Colors.text, fontSize: 14, lineHeight: 21 },
  scoreBig: { color: Colors.text, fontSize: 34, fontWeight: '800', marginVertical: Spacing.sm },
  scoreText: { color: Colors.muted, fontSize: 14, textAlign: 'center', lineHeight: 21 },
});
