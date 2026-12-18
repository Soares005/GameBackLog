import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../theme/colors';
import { Radius, Spacing } from '../theme/spacing';
import { Typography } from '../theme/typography';

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  outline?: boolean;
  fullWidth?: boolean;
};

export function PrimaryButton({ title, onPress, disabled = false, outline = false, fullWidth = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        fullWidth && styles.fullWidth,
        outline && styles.outline,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
      onPress={onPress}
    >
      <View style={styles.content}>
        <Text style={[styles.text, outline && styles.outlineText, disabled && styles.disabledText]}>{title}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  disabled: {
    backgroundColor: Colors.surfaceElevated,
    borderColor: Colors.border,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  text: {
    ...Typography.button,
    color: Colors.accentText,
  },
  outlineText: {
    color: Colors.accent,
  },
  disabledText: {
    color: Colors.textMuted,
  },
  pressed: {
    opacity: 0.84,
  },
});
