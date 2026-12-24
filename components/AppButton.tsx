import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts } from '../lib/theme';

type AppButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
};

// The only button of the app. The native Button draws light text, which is
// unreadable on top of the accent color.
export function AppButton({ title, onPress, disabled = false }: AppButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.dimmed]}
    >
      <Text style={styles.title}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dimmed: {
    opacity: 0.6,
  },
  title: {
    color: colors.onAccent,
    fontFamily: fonts.body,
    fontSize: 16,
  },
});
