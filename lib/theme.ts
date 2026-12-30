import { DarkTheme } from 'expo-router';
import { StyleSheet } from 'react-native';

// The only place with colors and fonts: screens never write their own.
export const colors = {
  background: '#0F1B2E',
  card: '#1B2D4A',
  accent: '#5FD6B0',
  // Text on top of the accent color (buttons).
  onAccent: '#0F1B2E',
  text: '#CFE8F5',
  textSecondary: '#6F8FB3',
  // The text color at 60%.
  placeholder: '#CFE8F599',
  // Provisional: the brand does not define an error color yet.
  error: '#FF8A80',
};

// Loaded in app/_layout.tsx. The weight is already inside each font file, so
// styles never set fontWeight (Android would draw a fake bold on top).
export const fonts = {
  title: 'Rubik_600SemiBold',
  body: 'Figtree_500Medium',
};

export const textStyles = StyleSheet.create({
  title: {
    color: colors.text,
    fontFamily: fonts.title,
  },
  body: {
    color: colors.text,
    fontFamily: fonts.body,
  },
  link: {
    color: colors.accent,
    fontFamily: fonts.body,
  },
  error: {
    color: colors.error,
    fontFamily: fonts.body,
  },
});

const bodyFont = { fontFamily: fonts.body, fontWeight: 'normal' } as const;
const titleFont = { fontFamily: fonts.title, fontWeight: 'normal' } as const;

// Colors and fonts of the headers, the tab bar and the screen background,
// which are drawn by Expo Router.
export const navigationTheme: typeof DarkTheme = {
  ...DarkTheme,
  colors: {
    primary: colors.accent,
    background: colors.background,
    card: colors.card,
    text: colors.text,
    border: colors.card,
    notification: colors.error,
  },
  fonts: { regular: bodyFont, medium: bodyFont, bold: titleFont, heavy: titleFont },
};
