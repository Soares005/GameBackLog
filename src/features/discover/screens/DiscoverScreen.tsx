import { FlatList, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { RawgGame } from '../../../services/rawg/rawgTypes';
import { rawgApi } from '../../../services/rawg/rawgApi';
import type { NavigationProp } from '../../../navigation/types';
import { Colors } from '../../../theme/colors';
import { Layout, Radius, Spacing } from '../../../theme/spacing';
import { Typography } from '../../../theme/typography';
import { EmptyState } from '../../../components/EmptyState';
import { GameCard } from '../../../components/GameCard';
import { LoadingState } from '../../../components/LoadingState';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { RawgAttribution } from '../../../components/RawgAttribution';

export default function DiscoverScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { width } = useWindowDimensions();
  const numColumns = width >= 1160 ? 5 : width >= 900 ? 4 : width >= 620 ? 3 : 2;
  const gridWidth = Math.min(width, Layout.contentMaxWidth) - Spacing.lg * 2;
  const cardWidth = (gridWidth - (numColumns - 1) * Spacing.md) / numColumns;
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [results, setResults] = useState<RawgGame[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!debouncedQuery.trim()) {
        setResults([]);
        setError(null);
        return;
      }
      setLoading(true);
      try {
        const response = await rawgApi.searchGames(debouncedQuery.trim(), 20);
        if (!cancelled) setResults(response.results);
        if (!cancelled) setError(null);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  const empty = results.length === 0 && !loading && debouncedQuery.trim() !== '';

  const onOpenDetails = (game: RawgGame) => {
    navigation.navigate('GameDetails', { game });
  };

  const renderItem = ({ item }: { item: RawgGame }) => (
    <GameCard game={item} onPress={onOpenDetails} fullWidth cardWidth={cardWidth} />
  );

  const headerContent = (
    <View style={styles.headerContent}>
      <Text style={styles.title}>Explorar jogos</Text>
      <Text style={styles.subtitle}>
        Encontra o próximo título para a tua lista.
      </Text>
      <View style={[styles.searchRow, searchFocused && styles.searchRowFocused]}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.searchIcon}>
          <View style={styles.searchLens} />
          <View style={styles.searchHandle} />
        </View>
        <TextInput
          style={styles.input}
          placeholder="Pesquisar por nome..."
          value={query}
          onChangeText={setQuery}
          placeholderTextColor={Colors.placeholderText}
          autoCapitalize="words"
          returnKeyType="search"
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          onSubmitEditing={() => setDebouncedQuery(query.trim())}
          selectionColor={Colors.accent}
          accessibilityLabel="Pesquisar jogos por nome"
        />
        <PrimaryButton title="Pesquisar" onPress={() => setDebouncedQuery(query.trim())} />
      </View>
    </View>
  );

  return (
    <FlatList
      key={`discover-${numColumns}`}
      style={styles.root}
      contentInsetAdjustmentBehavior="automatic"
      data={results}
      keyExtractor={(item) => String(item.id)}
      renderItem={renderItem}
      numColumns={numColumns}
      columnWrapperStyle={styles.resultRow}
      contentContainerStyle={styles.listContent}
      ListHeaderComponent={headerContent}
      ListEmptyComponent={() => (
        <View style={styles.emptyContainer}>
          {loading ? (
            <LoadingState message={debouncedQuery.trim() ? 'A pesquisar jogos...' : 'Pesquisa no catálogo RAWG para começar.'} />
          ) : empty && !error ? (
            <EmptyState title="Sem resultados" message="Experimenta pesquisar por outro nome." />
          ) : !debouncedQuery.trim() ? (
            <EmptyState title="Que jogo procuras?" message="Escreve um nome para explorar o catálogo RAWG." />
          ) : null}
        </View>
      )}
      ListFooterComponent={() => (
        <View style={styles.footer}>
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorTitle}>A pesquisa não foi concluída</Text>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
          <RawgAttribution />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  listContent: {
    width: '100%',
    maxWidth: Layout.contentMaxWidth,
    alignSelf: 'center',
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  resultRow: {
    width: '100%',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  headerContent: {
    width: '100%',
    paddingBottom: Spacing.lg,
  },
  title: {
    ...Typography.h1,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  searchRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingLeft: Spacing.md,
    paddingRight: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    backgroundColor: Colors.inputBackground,
  },
  searchRowFocused: {
    borderColor: Colors.accent,
  },
  searchIcon: {
    width: 20,
    height: 20,
    justifyContent: 'flex-start',
  },
  searchLens: {
    width: 12,
    height: 12,
    borderWidth: 1.5,
    borderColor: Colors.textMuted,
    borderRadius: Radius.pill,
  },
  searchHandle: {
    position: 'absolute',
    left: 12,
    top: 12,
    width: 7,
    height: 1.5,
    backgroundColor: Colors.textMuted,
    transform: [{ rotate: '45deg' }],
  },
  input: {
    flex: 1,
    minWidth: 0,
    color: Colors.text,
    paddingVertical: Spacing.md,
    fontSize: 16,
  },
  emptyContainer: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  footer: {
    width: '100%',
    paddingTop: Spacing.md,
    alignItems: 'center',
  },
  errorContainer: {
    width: '100%',
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: Radius.md,
    backgroundColor: Colors.errorSoft,
  },
  errorTitle: {
    ...Typography.body,
    color: Colors.text,
    fontWeight: '700',
    marginBottom: Spacing.xs,
  },
  errorText: {
    ...Typography.bodySmall,
    color: Colors.error,
  },
});
