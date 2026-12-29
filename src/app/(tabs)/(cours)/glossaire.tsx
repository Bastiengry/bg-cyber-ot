import { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { GLOSSARY, searchGlossary } from '@/data/glossary';

/** Glossaire OT avec recherche insensible aux accents. */
export default function Glossaire() {
  const [query, setQuery] = useState('');
  const results = searchGlossary(query);

  return (
    <View style={styles.screen}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Rechercher un sigle ou un mot"
        placeholderTextColor={Colors.muted}
        accessibilityLabel="Rechercher dans le glossaire"
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
        returnKeyType="search"
        style={styles.input}
      />
      <Text style={styles.count} accessibilityLiveRegion="polite">
        {results.length} / {GLOSSARY.length} termes
      </Text>
      <FlatList
        data={results}
        keyExtractor={(item) => item.term}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.definition}>Aucun terme trouvé. Essayez un autre mot.</Text>}
        renderItem={({ item }) => (
          <View style={styles.entry} accessible>
            <Text style={styles.term}>{item.term}</Text>
            <Text style={styles.definition}>{item.definition}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },
  input: {
    color: Colors.text,
    backgroundColor: Colors.card,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontSize: 16,
  },
  count: { color: Colors.muted, fontSize: 12, marginVertical: Spacing.sm },
  list: { paddingBottom: Spacing.xxl },
  entry: { paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
  term: { color: Colors.text, fontSize: 15, fontWeight: '800' },
  definition: { color: Colors.muted, fontSize: 14, lineHeight: 20, marginTop: 2 },
});
