import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { RawgGame } from '../services/rawg/rawgTypes';
import { Colors } from '../theme/colors';
import { Radius, Spacing } from '../theme/spacing';
import { Typography } from '../theme/typography';

type Props = {
  game: RawgGame;
  onPress: (game: RawgGame) => void;
  variant?: 'default' | 'compact';
  fullWidth?: boolean;
  cardWidth?: number;
};

export function GameCard({ game, onPress, variant = 'default', fullWidth = false, cardWidth }: Props) {
  const isCompact = variant === 'compact';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ver detalhes de ${game.name}`}
      onPress={() => onPress(game)}
      style={({ pressed }) => [
        styles.card,
        fullWidth && styles.fullWidthCard,
        isCompact && styles.compactCard,
        cardWidth !== undefined && { width: cardWidth },
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.imageContainer, isCompact && styles.compactImageContainer]}>
        {game.background_image ? (
          <Image
            style={styles.image}
            source={{ uri: game.background_image }}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholder} />
        )}
        <View style={styles.imageShade} />
        {game.rating != null && (
          <View style={styles.rating}>
            <Text style={styles.ratingText}>{game.rating.toFixed(1)}</Text>
            <Text style={styles.ratingSource}>RAWG</Text>
          </View>
        )}
      </View>
      <View style={styles.content}>
        <Text style={[styles.title, isCompact && styles.compactTitle]} numberOfLines={2}>
          {game.name}
        </Text>
        <View style={styles.meta}>
          {game.released && <Text style={styles.metaText}>{game.released.slice(0, 4)}</Text>}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 236,
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  compactCard: {
    width: 158,
    maxWidth: 158,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 0.76,
    backgroundColor: Colors.surface,
    overflow: 'hidden',
  },
  compactImageContainer: {
    aspectRatio: 0.82,
  },
  fullWidthCard: {
    width: '100%',
    maxWidth: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  placeholder: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.surfaceElevated,
  },
  imageShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.imageScrim,
  },
  rating: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    minWidth: 46,
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.sm,
    backgroundColor: Colors.badgeScrim,
  },
  ratingText: {
    ...Typography.label,
    color: Colors.accent,
  },
  ratingSource: {
    fontSize: 9,
    lineHeight: 12,
    color: Colors.textSecondary,
  },
  content: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  title: {
    ...Typography.body,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  compactTitle: {
    fontSize: 15,
    lineHeight: 20,
  },
  meta: {
    flexDirection: 'row',
    minHeight: 16,
  },
  metaText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  pressed: {
    opacity: 0.82,
  },
});
