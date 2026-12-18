import { Alert, FlatList, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useLibrary } from '../context/LibraryContext';
import type { LibraryEntry, LibraryStatus } from '../types';
import { LIBRARY_STATUSES } from '../types';
import type { NavigationProp } from '../../../navigation/types';
import { Colors } from '../../../theme/colors';
import { Layout, Radius, Spacing } from '../../../theme/spacing';
import { Typography } from '../../../theme/typography';
import { EmptyState } from '../../../components/EmptyState';
import { RawgAttribution } from '../../../components/RawgAttribution';
import { StatusBadge } from '../../../components/StatusBadge';

export default function LibraryScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { width } = useWindowDimensions();
  const numColumns = width >= 1160 ? 4 : width >= 820 ? 3 : 2;
  const gridWidth = Math.min(width, Layout.contentMaxWidth) - Spacing.lg * 2;
  const cardWidth = (gridWidth - (numColumns - 1) * Spacing.md) / numColumns;
  const { entries, totalCount, countByStatus, removeEntry } = useLibrary();
  const [filter, setFilter] = useState<LibraryStatus | 'Todos'>('Todos');
  const [search, setSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: `Minha biblioteca (${totalCount})` });
  }, [navigation, totalCount]);

  const counts = countByStatus();

  const filtered = useMemo(
    () =>
      entries.filter(
        (entry) =>
          (filter === 'Todos' || entry.status === filter) &&
          entry.game.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [entries, filter, search],
  );

  const onOpenDetails = (entry: LibraryEntry) => {
    navigation.navigate('GameDetails', { game: entry.game });
  };

  const onEditEntry = (entry: LibraryEntry) => {
    navigation.navigate('ManageLibraryEntry', { game: entry.game, entry });
  };

  const onRemoveEntry = (entry: LibraryEntry) => {
    Alert.alert(
      'Remover da biblioteca',
      `Tem a certeza que pretende remover "${entry.game.name}" da sua biblioteca?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Remover', style: 'destructive', onPress: () => removeEntry(entry.gameId) },
      ],
    );
  };

  const headerContent = (
    <View style={styles.headerContent}>
      <View style={styles.titleBlock}>
        <Text style={styles.title}>A tua biblioteca</Text>
        <Text style={styles.subtitle}>
          {totalCount} {totalCount === 1 ? 'jogo acompanhado' : 'jogos acompanhados'}
        </Text>
      </View>

      <View style={styles.summaryRow}>
        {LIBRARY_STATUSES.map((status) => (
          <View key={status} style={styles.summaryItem}>
            <StatusBadge status={status} compact style={styles.summaryBadge} />
            <Text style={styles.summaryCount}>{counts[status]}</Text>
          </View>
        ))}
      </View>

      <View style={styles.controls}>
        <View style={[styles.searchRow, searchFocused && styles.searchRowFocused]}>
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.searchIcon}>
            <View style={styles.searchLens} />
            <View style={styles.searchHandle} />
          </View>
          <TextInput
            style={styles.input}
            placeholder="Pesquisar na biblioteca..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor={Colors.placeholderText}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            selectionColor={Colors.accent}
            accessibilityLabel="Pesquisar na biblioteca por nome"
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
          accessibilityLabel="Filtrar jogos por estado"
        >
          {(['Todos', ...LIBRARY_STATUSES] as const).map((status) => {
            const active = filter === status;
            return (
              <Pressable
                key={status}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.filterChip,
                  active && styles.filterChipActive,
                  pressed && styles.filterChipPressed,
                ]}
                onPress={() => setFilter(status)}
              >
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                  {status}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );

  const renderItem = ({ item }: { item: LibraryEntry }) => (
    <View style={[styles.entryContainer, { width: cardWidth }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Ver detalhes de ${item.game.name}`}
        style={({ pressed }) => [styles.entryPressable, pressed && styles.entryPressed]}
        onPress={() => onOpenDetails(item)}
      >
        {item.game.background_image ? (
          <Image source={{ uri: item.game.background_image }} style={styles.entryImage} resizeMode="cover" />
        ) : (
          <View style={styles.entryPlaceholder} />
        )}
        <View pointerEvents="none" style={styles.entryShade} />
        <View style={styles.entryStatus}>
          <StatusBadge status={item.status} compact />
        </View>
        <View style={styles.entryInfo}>
          <Text style={styles.entryTitle} numberOfLines={2}>{item.game.name}</Text>
          <View style={styles.entryMetaRow}>
            {item.game.released && <Text style={styles.entryMeta}>{item.game.released.slice(0, 4)}</Text>}
            {item.personalRating != null && (
              <Text style={styles.entryRating}>{item.personalRating}/10 pessoal</Text>
            )}
          </View>
        </View>
      </Pressable>
      <View style={styles.entryActions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => onEditEntry(item)}
          style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
          hitSlop={4}
        >
          <Text style={styles.editText}>Editar</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => onRemoveEntry(item)}
          style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
          hitSlop={4}
        >
          <Text style={styles.deleteText}>Eliminar</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <FlatList
      key={`library-${numColumns}`}
      style={styles.root}
      contentInsetAdjustmentBehavior="automatic"
      data={filtered}
      keyExtractor={(item) => String(item.gameId)}
      renderItem={renderItem}
      numColumns={numColumns}
      columnWrapperStyle={styles.column}
      contentContainerStyle={styles.listContent}
      ListHeaderComponent={headerContent}
      ListEmptyComponent={() => (
        <View style={styles.emptyContainer}>
          {entries.length === 0 ? (
            <EmptyState
              title="A tua coleção começa aqui"
              message="Pesquisa jogos em Explorar e adiciona-os à biblioteca para acompanhares o teu progresso."
            />
          ) : (
            <EmptyState
              title="Sem jogos nesta seleção"
              message="Experimenta outro estado ou termo de pesquisa."
            />
          )}
        </View>
      )}
      ListFooterComponent={() => (
        <View style={styles.footer}>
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
  column: {
    width: '100%',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  headerContent: {
    width: '100%',
    paddingBottom: Spacing.md,
  },
  titleBlock: {
    marginBottom: Spacing.xl,
  },
  title: {
    ...Typography.h1,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  summaryRow: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    paddingVertical: Spacing.lg,
    marginBottom: Spacing.xl,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  summaryBadge: {
    paddingHorizontal: Spacing.sm,
  },
  summaryItem: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  summaryCount: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  controls: {
    gap: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  searchRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.md,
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
  filterRow: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingRight: Spacing.md,
  },
  filterChip: {
    minHeight: 42,
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
  },
  filterChipActive: {
    backgroundColor: Colors.accent,
  },
  filterChipPressed: {
    opacity: 0.76,
  },
  filterChipText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  filterChipTextActive: {
    color: Colors.accentText,
    fontWeight: '700',
  },
  entryContainer: {
    maxWidth: 300,
    flexGrow: 0,
    flexShrink: 0,
  },
  entryPressable: {
    width: '100%',
    aspectRatio: 0.78,
    position: 'relative',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceElevated,
  },
  entryPressed: {
    opacity: 0.84,
  },
  entryImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  entryPlaceholder: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.surfaceElevated,
  },
  entryShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.imageScrim,
  },
  entryStatus: {
    position: 'absolute',
    top: Spacing.md,
    left: Spacing.md,
  },
  entryInfo: {
    padding: Spacing.md,
    backgroundColor: Colors.cardScrim,
  },
  entryTitle: {
    ...Typography.body,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  entryMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.md,
  },
  entryMeta: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  entryRating: {
    ...Typography.caption,
    color: Colors.accent,
    fontWeight: '700',
  },
  entryActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
    paddingTop: Spacing.xs,
  },
  actionButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  actionPressed: {
    opacity: 0.7,
  },
  editText: {
    ...Typography.bodySmall,
    color: Colors.accent,
    fontWeight: '700',
  },
  deleteText: {
    ...Typography.bodySmall,
    color: Colors.error,
    fontWeight: '600',
  },
  emptyContainer: {
    width: '100%',
    alignItems: 'center',
    paddingTop: Spacing.xl,
  },
  footer: {
    width: '100%',
    paddingTop: Spacing.xl,
    alignItems: 'center',
  },
});
