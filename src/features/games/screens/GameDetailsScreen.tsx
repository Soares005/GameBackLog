import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useEffect, useState } from 'react';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { RawgGame } from '../../../services/rawg/rawgTypes';
import { rawgApi, stripHtml } from '../../../services/rawg/rawgApi';
import { useLibrary } from '../../library/context/LibraryContext';
import type { LibraryEntry } from '../../library/types';
import type { NavigationProp, RootStackParamList } from '../../../navigation/types';
import { Colors } from '../../../theme/colors';
import { Layout, Radius, Spacing } from '../../../theme/spacing';
import { Typography } from '../../../theme/typography';
import { LoadingState } from '../../../components/LoadingState';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { RawgAttribution } from '../../../components/RawgAttribution';
import { SectionHeader } from '../../../components/SectionHeader';
import { StatusBadge } from '../../../components/StatusBadge';

export default function GameDetailsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'GameDetails'>>();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const { game } = route.params;
  const { isInLibrary, findEntry, removeEntry } = useLibrary();

  const [details, setDetails] = useState<RawgGame>(game);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [entry, setEntry] = useState<LibraryEntry | undefined>(undefined);

  const inLibrary = isInLibrary(game.id);

  useEffect(() => {
    const run = async () => {
      if (inLibrary) {
        setEntry(findEntry(game.id));
      } else {
        setEntry(undefined);
      }
    };
    run();
  }, [inLibrary, game.id, findEntry]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (game.description) {
        setDetails(game);
        return;
      }
      setLoadingDetails(true);
      try {
        const full = await rawgApi.getGameDetails(game.id);
        if (!cancelled) setDetails(full);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err));
      } finally {
        if (!cancelled) setLoadingDetails(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [game]);

  const genres = details.genres.map((genre) => genre.name).join(', ');
  const platforms = details.platforms.map((item) => item.platform.name).join(', ');
  const released = details.released
    ? new Date(details.released).toLocaleDateString('pt-PT', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '—';
  const ratingText = details.rating != null ? details.rating.toFixed(1) : '—';
  const metacriticText = details.metacritic != null ? String(details.metacritic) : '—';

  const onAddToLibrary = () => {
    navigation.navigate('ManageLibraryEntry', { game: details });
  };

  const onEditEntry = () => {
    if (entry) navigation.navigate('ManageLibraryEntry', { game: details, entry });
  };

  const onRemoveEntry = () => {
    Alert.alert(
      'Remover da biblioteca',
      `Tem a certeza que pretende remover "${details.name}" da sua biblioteca?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Remover', style: 'destructive', onPress: () => removeEntry(game.id) },
      ],
    );
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, isWide && styles.contentWide]}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={[styles.hero, { height: isWide ? Layout.detailsHeroHeight : 360 }]}>
        {details.background_image ? (
          <Image source={{ uri: details.background_image }} style={styles.heroImage} resizeMode="cover" />
        ) : (
          <View style={styles.heroPlaceholder} />
        )}
        <View pointerEvents="none" style={styles.heroShade} />
        <View style={styles.heroContent}>
          <Text style={styles.name}>{details.name}</Text>
          <View style={styles.scoreRow}>
            <View style={styles.scoreItem}>
              <Text style={styles.scoreValue}>{ratingText}</Text>
              <Text style={styles.scoreLabel}>RAWG</Text>
            </View>
            {details.metacritic != null && (
              <View style={styles.scoreItem}>
                <Text style={styles.scoreValue}>{metacriticText}</Text>
                <Text style={styles.scoreLabel}>Metacritic</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      <View style={styles.detailsBody}>
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Lançamento</Text>
            <Text style={styles.metaValue}>{released}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Géneros</Text>
            <Text style={styles.metaValue}>{genres || '—'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Plataformas</Text>
            <Text style={styles.metaValue}>{platforms || '—'}</Text>
          </View>
        </View>

        <View style={styles.descriptionSection}>
          <SectionHeader title="Descrição" />
          <Text style={styles.description}>
            {stripHtml(details.description) || 'Sem descrição disponível.'}
          </Text>
        </View>

        {inLibrary && entry ? (
          <View style={styles.entrySection}>
            <SectionHeader title="Na tua biblioteca" subtitle="O teu registo pessoal deste jogo" />
            <View style={styles.entryRow}>
              <StatusBadge status={entry.status} />
              <Text style={styles.entryMeta}>
                Plataforma: {entry.platform}
                {entry.personalRating != null ? `  ·  Classificação: ${entry.personalRating}/10` : ''}
              </Text>
            </View>
            <View style={[styles.entryActions, isWide && styles.entryActionsWide]}>
              <View style={styles.entryActionPrimary}>
                <PrimaryButton title="Editar entrada" onPress={onEditEntry} outline fullWidth />
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={onRemoveEntry}
                style={({ pressed }) => [styles.removeButton, pressed && styles.pressed]}
                hitSlop={8}
              >
                <Text style={styles.removeText}>Remover da biblioteca</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.addAction}>
            <PrimaryButton title="Adicionar à biblioteca" onPress={onAddToLibrary} fullWidth />
          </View>
        )}

        {loadingDetails && <LoadingState message="A carregar detalhes..." />}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorTitle}>Não foi possível carregar todos os detalhes</Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <RawgAttribution />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    width: '100%',
    paddingBottom: Spacing.xxxl,
  },
  contentWide: {
    maxWidth: Layout.contentMaxWidth,
    alignSelf: 'center',
  },
  hero: {
    width: '100%',
    position: 'relative',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    backgroundColor: Colors.surfaceElevated,
  },
  heroImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  heroPlaceholder: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.surfaceElevated,
  },
  heroShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.imageScrim,
  },
  heroContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xl,
    backgroundColor: Colors.contentScrim,
  },
  name: {
    ...Typography.h1,
    color: Colors.text,
    marginBottom: Spacing.lg,
  },
  scoreRow: {
    flexDirection: 'row',
    gap: Spacing.xl,
  },
  scoreItem: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.sm,
  },
  scoreValue: {
    ...Typography.h3,
    color: Colors.accent,
    fontVariant: ['tabular-nums'],
  },
  scoreLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  detailsBody: {
    width: '100%',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
    paddingBottom: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  metaItem: {
    flexBasis: 140,
    flexGrow: 1,
  },
  metaLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
  },
  metaValue: {
    ...Typography.body,
    color: Colors.text,
    fontWeight: '600',
  },
  descriptionSection: {
    paddingTop: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  description: {
    ...Typography.body,
    color: Colors.textSecondary,
    lineHeight: 26,
    maxWidth: 760,
  },
  entrySection: {
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
  },
  entryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  entryMeta: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    flexShrink: 1,
  },
  entryActions: {
    gap: Spacing.md,
  },
  entryActionsWide: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  entryActionPrimary: {
    width: '100%',
    flex: 1,
    minWidth: 0,
  },
  addAction: {
    width: '100%',
    maxWidth: 360,
    marginBottom: Spacing.xl,
  },
  removeButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  removeText: {
    ...Typography.bodySmall,
    color: Colors.error,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.72,
  },
  errorContainer: {
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    backgroundColor: Colors.errorSoft,
    borderRadius: Radius.md,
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
