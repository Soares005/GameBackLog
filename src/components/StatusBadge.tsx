import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Colors, StatusColors } from '../theme/colors';
import { Radius, Spacing } from '../theme/spacing';
import { Typography } from '../theme/typography';
import type { LibraryStatus } from '../features/library/types';

type Props = {
  status: LibraryStatus;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
  onPress?: () => void;
};

export function StatusBadge({ status, style, compact = false, onPress }: Props) {
  const color = StatusColors[status];
  const content = <Text style={[styles.text, compact && styles.compactText, { color: color.text }]}>{status}</Text>;

  if (!onPress) {
    return (
      <View style={[styles.badge, compact && styles.compactBadge, { backgroundColor: color.background, borderColor: color.border }, style]}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.badge,
        compact && styles.compactBadge,
        { backgroundColor: color.background, borderColor: color.border },
        pressed && styles.pressed,
        style,
      ]}
      onPress={onPress}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.pill,
  },
  text: {
    ...Typography.label,
    color: Colors.text,
  },
  compactText: {
    fontSize: 11,
    lineHeight: 16,
  },
  pressed: {
    opacity: 0.75,
  },
});
