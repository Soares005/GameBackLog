import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { RawgGame } from '../../../services/rawg/rawgTypes';
import { rawgApi } from '../../../services/rawg/rawgApi';
import { useLibrary } from '../../library/context/LibraryContext';
import { LIBRARY_STATUSES, type LibraryStatus } from '../../library/types';
import type { NavigationProp } from '../../../navigation/types';
import { Colors } from '../../../theme/colors';
import { Layout, Radius, Spacing } from '../../../theme/spacing';
import { Typography } from '../../../theme/typography';
import { EmptyState } from '../../../components/EmptyState';
import { GameCard } from '../../../components/GameCard';
import { LoadingState } from '../../../components/LoadingState';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { RawgAttribution } from '../../../components/RawgAttribution';
import { SectionHeader } from '../../../components/SectionHeader';

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { width } = useWindowDimensions();
  const isWide = width >= 760;
  const { totalCount, countByStatus } = useLibrary();
  const [featured, setFeatured] = useState<RawgGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      try {
        const response = await rawgApi.getTopRated(10);
        if (!cancelled) setFeatured(response.results);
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
  }, []);

  const counts = countByStatus();
  const featuredGame = featured[0];
  const popularGames = featured.slice(1);

  const onOpenDetails = (game: RawgGame) => {
    navigation.navigate('GameDetails', { game });
  };

  const renderPopularGame = ({ item }: { item: RawgGame }) => (
    <GameCard game={item} onPress={onOpenDetails} variant="compact" />
  );

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.scrollContent, isWide && styles.scrollContentWide]}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={[styles.header, isWide && styles.headerWide]}>
        <View style={styles.headerCopy}>
          <Text style={styles.welcomeTitle}>O teu próximo jogo começa aqui.</Text>
          <Text style={styles.intro}>Descobre títulos e mantém o teu progresso organizado.</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('Library')}
          style={({ pressed }) => [styles.libraryLink, pressed && styles.pressed]}
          hitSlop={8}
        >
          <Text style={styles.libraryLinkText}>A minha biblioteca</Text>
        </Pressable>
      </View>

      <SectionHeader title="Em destaque" subtitle="Uma seleção dos jogos mais bem classificados na RAWG" />

      {loading ? (
        <View style={styles.heroLoading}>
          <LoadingState message="A carregar jogos em destaque..." />
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Não foi possível carregar os jogos</Text>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : featuredGame ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Ver detalhes de ${featuredGame.name}`}
          onPress={() => onOpenDetails(featuredGame)}
          style={({ pressed }) => [
            styles.hero,
            isWide && styles.heroWide,
            pressed && styles.heroPressed,
          ]}
        >
          {featuredGame.background_image ? (
            <Image source={{ uri: featuredGame.background_image }} style={styles.heroImage} resizeMode="cover" />
          ) : (
            <View style={styles.heroPlaceholder} />
          )}
          <View pointerEvents="none" style={styles.heroShade} />
          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>{featuredGame.name}</Text>
            <View style={styles.heroMeta}>
              {featuredGame.genres?.[0]?.name && (
                <Text style={styles.heroMetaText}>{featuredGame.genres[0].name}</Text>
              )}
              {featuredGame.released && (
                <Text style={styles.heroMetaText}>{featuredGame.released.slice(0, 4)}</Text>
              )}
              {featuredGame.rating != null && (
                <Text style={styles.heroRating}>RAWG {featuredGame.rating.toFixed(1)}</Text>
              )}
            </View>
            <Text style={styles.heroAction}>Ver detalhes</Text>
          </View>
        </Pressable>
      ) : (
        <EmptyState title="Sem jogos em destaque" message="Tenta novamente mais tarde." />
      )}

      <View style={styles.popularSection}>
        <SectionHeader title="Mais bem classificados" subtitle="Continua a explorar o catálogo RAWG" />
        {loading ? null : error ? null : popularGames.length > 0 ? (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={popularGames}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderPopularGame}
            contentContainerStyle={styles.popularList}
          />
        ) : featuredGame ? (
          <Text style={styles.secondaryText}>Não há outros jogos para mostrar.</Text>
        ) : null}
      </View>

      <View style={styles.librarySection}>
        <SectionHeader
          title="A tua biblioteca"
          subtitle="O teu progresso, num só lugar"
          actionTitle="Ver tudo"
          onPress={() => navigation.navigate('Library')}
        />
        <View style={styles.totalRow}>
          <Text style={styles.totalValue}>{totalCount}</Text>
          <Text style={styles.totalLabel}>{totalCount === 1 ? 'jogo guardado' : 'jogos guardados'}</Text>
        </View>
        <View style={styles.statusGrid}>
          {LIBRARY_STATUSES.map((status: LibraryStatus) => (
            <View key={status} style={[styles.statusItem, isWide && styles.statusItemWide]}>
              <Text style={styles.statusCount}>{counts[status] ?? 0}</Text>
              <Text style={styles.statusLabel}>{status}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.actionsRow, isWide && styles.actionsRowWide]}>
        <View style={styles.actionItem}>
          <PrimaryButton title="Explorar jogos" onPress={() => navigation.navigate('Discover')} fullWidth />
        </View>
        <View style={styles.actionItem}>
          <PrimaryButton title="Abrir biblioteca" onPress={() => navigation.navigate('Library')} outline fullWidth />
        </View>
      </View>

      <RawgAttribution />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    width: '100%',
    maxWidth: Layout.contentMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  scrollContentWide: {
    paddingHorizontal: Spacing.xxxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.lg,
    marginBottom: Spacing.xxxl,
  },
  headerWide: {
    marginBottom: Spacing.xxxl,
  },
  headerCopy: {
    flex: 1,
  },
  welcomeTitle: {
    ...Typography.h3,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  intro: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  libraryLink: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
  },
  libraryLinkText: {
    ...Typography.label,
    color: Colors.text,
  },
  heroLoading: {
    minHeight: 250,
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
  },
  hero: {
    width: '100%',
    height: 390,
    maxHeight: 480,
    position: 'relative',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceElevated,
    marginBottom: Spacing.xxxl,
  },
  heroWide: {
    height: 440,
  },
  heroPressed: {
    opacity: 0.9,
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
  heroTitle: {
    ...Typography.h1,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  heroMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  heroMetaText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  heroRating: {
    ...Typography.label,
    color: Colors.accent,
  },
  heroAction: {
    ...Typography.button,
    color: Colors.text,
  },
  popularSection: {
    marginBottom: Spacing.xxxl,
  },
  popularList: {
    gap: Spacing.md,
    paddingRight: Spacing.lg,
  },
  librarySection: {
    marginBottom: Spacing.xl,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.md,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  totalValue: {
    ...Typography.h1,
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  totalLabel: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    paddingTop: Spacing.lg,
  },
  statusItem: {
    flexBasis: '47%',
    flexGrow: 1,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  statusItemWide: {
    flexBasis: '22%',
  },
  statusCount: {
    ...Typography.h3,
    color: Colors.accent,
    fontVariant: ['tabular-nums'],
  },
  statusLabel: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  actionsRow: {
    gap: Spacing.md,
    width: '100%',
    marginBottom: Spacing.xl,
  },
  actionsRowWide: {
    flexDirection: 'row',
  },
  actionItem: {
    width: '100%',
    flex: 1,
    minWidth: 0,
  },
  errorContainer: {
    padding: Spacing.xl,
    marginBottom: Spacing.xxxl,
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
  secondaryText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  pressed: {
    opacity: 0.72,
  },
});
