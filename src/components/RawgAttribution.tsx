import { Linking, Pressable, StyleSheet, Text } from 'react-native';
import { Colors } from '../theme/colors';
import { Spacing } from '../theme/spacing';
import { Typography } from '../theme/typography';

const openRawg = () => Linking.openURL('https://rawg.io');

export function RawgAttribution() {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={openRawg}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <Text style={styles.text}>
        Game data and images provided by{' '}
        <Text style={styles.link}>RAWG</Text>
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.xs,
    alignItems: 'center',
  },
  text: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  link: {
    color: Colors.accent,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  pressed: {
    opacity: 0.72,
  },
});
