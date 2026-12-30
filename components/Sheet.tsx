import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, textStyles } from '../lib/theme';
import { LoadingBar } from './LoadingBar';

type SheetProps = {
  title: string;
  // Shows the moving bar at the top of the sheet.
  isLoading?: boolean;
  children: ReactNode;
};

// Panel with rounded top corners that sits at the bottom of a screen.
export function Sheet({ title, isLoading = false, children }: SheetProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.sheet, { paddingBottom: Math.max(30, insets.bottom + 14) }]}>
      {isLoading ? <LoadingBar style={styles.bar} /> : null}
      <View style={styles.content}>
        <Text accessibilityRole="header" style={[textStyles.title, styles.title]}>
          {title}
        </Text>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 26,
  },
  bar: {
    backgroundColor: colors.background,
    height: 4,
    left: 24,
    position: 'absolute',
    right: 24,
    top: 12,
  },
  // On tablets the content stays in a comfortable width.
  content: {
    alignSelf: 'center',
    maxWidth: 480,
    width: '100%',
  },
  title: {
    fontSize: 26,
    marginBottom: 14,
  },
});
