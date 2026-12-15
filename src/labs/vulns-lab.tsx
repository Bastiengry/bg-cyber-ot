import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, PrimaryButton, ProgressBar } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { VULN_ACTIONS, VULN_ITEMS, type VulnAction } from '@/data/labs-data';
import { isPassed, type LabResult } from '@/lib/labs';

/**
 * Atelier noté « Priorisation de vulnérabilités » : pour chaque vulnérabilité
 * et son contexte d'usine, choisir entre corriger en urgence, compenser ou
 * planifier, avec correction immédiate. `onComplete` reçoit le score une fois
 * par passage.
 */
export default function VulnsLab({ onComplete }: { onComplete: (result: LabResult) => void }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<VulnAction | null>(null);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);
  // Gardes synchrones contre le double appui (l'état de la closure est périmé
  // jusqu'au rendu suivant) : réponse comptée deux fois, score envoyé deux fois.
  const answeredRef = useRef(false);
  const reportedRef = useRef(false);

  const total = VULN_ITEMS.length;
  const item = VULN_ITEMS[index];
  const isCorrect = choice === item.expected;
  const isLast = index + 1 >= total;

  function choose(action: VulnAction) {
    if (choice || answeredRef.current) return;
    answeredRef.current = true;
    setChoice(action);
    if (action === item.expected) setCorrect((c) => c + 1);
  }

  function next() {
    if (!answeredRef.current) return;
    if (!isLast) {
      answeredRef.current = false;
      setIndex(index + 1);
      setChoice(null);
      return;
    }
    if (reportedRef.current) return;
    reportedRef.current = true;
    setFinished(true);
    onComplete({ correct, total });
  }

  function restart() {
    answeredRef.current = false;
    reportedRef.current = false;
    setIndex(0);
    setChoice(null);
    setCorrect(0);
    setFinished(false);
  }

  if (finished) {
    const passed = isPassed(correct, total);
    return (
      <Card style={{ alignItems: 'center' }}>
        <Text style={{ fontSize: 44 }}>{passed ? '✅' : '🩹'}</Text>
        <Text style={styles.scoreBig}>
          {correct}/{total}
        </Text>
        <Text style={styles.scoreText}>
          {passed
            ? 'Priorisation maîtrisée : vous croisez exposition, exploitation active et contraintes du procédé au lieu de suivre le seul score CVSS.'
            : 'Objectif 80% : exposé sur Internet et exploité = urgence ; automate en production sans correctif qualifié = mesure compensatoire ; faible exposition = maintenance planifiée.'}
        </Text>
        <PrimaryButton label="Refaire" tone="blue" onPress={restart} style={{ alignSelf: 'stretch', marginTop: Spacing.lg }} />
      </Card>
    );
  }

  return (
    <View style={{ gap: Spacing.md }}>
      <ProgressBar pct={((index + (choice ? 1 : 0)) / total) * 100} tone="blue" />
      <Text style={styles.counter}>
        VULNÉRABILITÉ {index + 1} / {total}
      </Text>
      <Card>
        <Text style={styles.label}>{item.label}</Text>
        <Text style={styles.asset}>{item.asset}</Text>
        <Text style={styles.hint}>{item.context}</Text>
        <View style={styles.actions}>
          {VULN_ACTIONS.map((a) => {
            let borderColor: string = Colors.border;
            let bg: string = Colors.cardAlt;
            let fg: string = Colors.text;
            if (choice) {
              if (a === item.expected) {
                borderColor = Colors.accent;
                bg = 'rgba(57,217,138,0.12)';
                fg = Colors.accent;
              } else if (a === choice) {
                borderColor = Colors.red;
                bg = 'rgba(242,69,92,0.12)';
                fg = Colors.red;
              }
            }
            return (
              <Pressable
                key={a}
                onPress={() => choose(a)}
                disabled={Boolean(choice)}
                accessibilityRole="button"
                accessibilityState={{ disabled: Boolean(choice), selected: a === choice }}
                style={[styles.actionButton, { borderColor, backgroundColor: bg }]}
              >
                <Text style={[styles.actionText, { color: fg }]}>{a}</Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {choice && (
        <Card style={{ borderColor: isCorrect ? Colors.accent : Colors.red }}>
          <Text style={{ color: isCorrect ? Colors.accent : Colors.red, fontWeight: '800', marginBottom: 6 }}>
            {isCorrect ? '✔ Correct' : `✘ Réponse : ${item.expected}`}
          </Text>
          <Text style={styles.whyText}>{item.why}</Text>
        </Card>
      )}

      <PrimaryButton
        label={!choice ? 'Choisissez une décision' : isLast ? 'Voir mon résultat' : 'Vulnérabilité suivante'}
        onPress={next}
        disabled={!choice}
        style={{ marginBottom: Spacing.xl }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  counter: { color: Colors.muted, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  label: { color: Colors.amber, fontSize: 13, fontWeight: '800' },
  asset: { color: Colors.text, fontSize: 17, fontWeight: '700', lineHeight: 24, marginTop: 4 },
  hint: { color: Colors.muted, fontSize: 13, lineHeight: 19, marginTop: 6 },
  actions: { gap: Spacing.sm, marginTop: Spacing.lg },
  actionButton: {
    paddingVertical: 12,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  actionText: { fontWeight: '700', fontSize: 14 },
  whyText: { color: Colors.text, fontSize: 14, lineHeight: 21 },
  scoreBig: { color: Colors.text, fontSize: 34, fontWeight: '800', marginVertical: Spacing.sm },
  scoreText: { color: Colors.muted, fontSize: 14, textAlign: 'center', lineHeight: 21 },
});
