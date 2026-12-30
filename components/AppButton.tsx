import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts } from '../lib/theme';

type AppButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  // Working on the last tap: does not accept another one, but keeps its color.
  isBusy?: boolean;
  // "outline" is for a second action next to the main button.
  variant?: 'filled' | 'outline';
};

// The only button of the app. The native Button draws light text, which is
// unreadable on top of the accent color.
export function AppButton({
  title,
  onPress,
  disabled = false,
  isBusy = false,
  variant = 'filled',
}: AppButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy: isBusy }}
      disabled={disabled || isBusy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'outline' ? styles.outline : styles.filled,
        (pressed || disabled) && styles.dimmed,
      ]}
    >
      <Text style={[styles.title, variant === 'outline' && styles.outlineTitle]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 14,
    justifyContent: 'center',
    minHeight: 54,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filled: {
    backgroundColor: colors.accent,
  },
  outline: {
    borderColor: colors.accent,
    borderWidth: 1.5,
  },
  dimmed: {
    opacity: 0.6,
  },
  title: {
    color: colors.onAccent,
    fontFamily: fonts.body,
    fontSize: 16,
    textAlign: 'center',
  },
  outlineTitle: {
    color: colors.accent,
  },
});
