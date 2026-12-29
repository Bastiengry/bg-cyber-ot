import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing } from '@/constants/theme';
import type { LessonDiagram } from '@/data/courses';

/** Schéma en couches empilées, avec le point de contrôle entre deux couches. */
export function LayerDiagram({ diagram }: { diagram: LessonDiagram }) {
  return (
    <View style={styles.box}>
      {diagram.layers.map((layer, i) => (
        <View key={layer.title}>
          {i > 0 && <Text style={styles.link}>{diagram.links[i - 1]}</Text>}
          <View style={[styles.layer, { borderColor: Colors[layer.tone] }]}>
            <Text style={[styles.title, { color: Colors[layer.tone] }]}>{layer.title}</Text>
            <Text style={styles.detail}>{layer.detail}</Text>
          </View>
        </View>
      ))}
      <Text style={styles.caption}>{diagram.caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: Colors.cardAlt, borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.md },
  layer: { borderWidth: 1, borderRadius: Radius.sm, padding: Spacing.md },
  title: { fontSize: 14, fontWeight: '800' },
  detail: { color: Colors.text, fontSize: 13, lineHeight: 19, marginTop: 2 },
  link: { color: Colors.muted, fontSize: 12, fontWeight: '700', textAlign: 'center', paddingVertical: Spacing.sm },
  caption: { color: Colors.muted, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: Spacing.md },
});
