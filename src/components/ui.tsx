import { Colors, Radius, Spacing } from '@/constants/theme';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Conteneur racine d'un écran : fond sombre, marges de sécurité (encoche) et,
 * par défaut, défilement vertical.
 *
 * @param scroll - `false` pour un contenu qui gère lui-même son défilement.
 * @param indicator - affiche la barre de défilement verticale.
 */
export function Screen({ children, scroll = true, indicator = false }: {
  children: React.ReactNode;
  scroll?: boolean;
  indicator?: boolean;
}) {
  if (!scroll) {
    return (
      <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
        {children}
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={indicator}>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Titre principal d'un écran, avec sous-titre facultatif.
 * Exposé comme en-tête aux lecteurs d'écran.
 */
export function Title({ children, subtitle }: { children: string; subtitle?: string }) {
  return (
    <View style={{ marginBottom: Spacing.lg }}>
      <Text style={styles.title} accessibilityRole="header">
        {children}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

/**
 * Carte de contenu. Avec `onPress`, la carte devient un bouton accessible
 * (rôle `button`, libellé facultatif via `accessibilityLabel`).
 *
 * @param bordered - dessine la bordure de la carte (vrai par défaut).
 */
export function Card({ children, style, onPress, bordered = true, accessibilityLabel }: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  bordered?: boolean;
  accessibilityLabel?: string;
}) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [styles.card, bordered && styles.cardBorder, style, pressed && { opacity: 0.7 }]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, bordered && styles.cardBorder, style]}>{children}</View>;
}

/** Étiquette compacte (niveau, statut, score) déclinée en plusieurs tons. */
export function Pill({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'accent' | 'amber' | 'red' | 'blue' }) {
  const bg = {
    neutral: Colors.cardAlt,
    accent: 'rgba(57,217,138,0.15)',
    amber: 'rgba(245,166,35,0.15)',
    red: 'rgba(242,69,92,0.15)',
    blue: 'rgba(76,158,235,0.15)',
  }[tone];
  const fg = { neutral: Colors.muted, accent: Colors.accent, amber: Colors.amber, red: Colors.red, blue: Colors.blue }[tone];
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Text style={[styles.pillText, { color: fg }]}>{label}</Text>
    </View>
  );
}

/**
 * Barre de progression horizontale.
 *
 * @param pct - pourcentage affiché ; borné à [0, 100], une valeur non finie
 *   (NaN, Infinity) est traitée comme 0.
 */
export function ProgressBar({ pct, tone = 'accent' }: { pct: number; tone?: 'accent' | 'amber' | 'blue' }) {
  const color = { accent: Colors.accent, amber: Colors.amber, blue: Colors.blue }[tone];
  const value = clampPct(pct);
  return (
    <View
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value) }}
    >
      <View style={[styles.fill, { width: `${value}%`, backgroundColor: color }]} />
    </View>
  );
}

/** Borne un pourcentage dans [0, 100] ; toute valeur non finie vaut 0. */
export function clampPct(pct: number): number {
  return Number.isFinite(pct) ? Math.min(100, Math.max(0, pct)) : 0;
}

/**
 * Bouton d'action principal. Désactivé, il est grisé, n'appelle plus
 * `onPress` et l'annonce aux lecteurs d'écran.
 */
export function PrimaryButton({ label, onPress, tone = 'accent', disabled, style }: {
  label: string;
  onPress: () => void;
  tone?: 'accent' | 'red' | 'blue';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = { accent: Colors.accent, red: Colors.red, blue: Colors.blue }[tone];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg },
        pressed && { opacity: 0.8 },
        disabled && { opacity: 0.4 },
        style,
      ]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  title: {
    color: Colors.text,
    fontSize: 26,
    fontWeight: '800',
  },
  subtitle: {
    color: Colors.muted,
    fontSize: 14,
    marginTop: 4,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: Spacing.lg,
  },
  cardBorder: {
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.cardAlt,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  button: {
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#0A0E13',
    fontWeight: '800',
    fontSize: 15,
  },
});
