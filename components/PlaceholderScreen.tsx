import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { textStyles } from '../lib/theme';

type PlaceholderScreenProps = {
  title: string;
  children?: ReactNode;
};

// Provisional screen: shows only the screen name until the real screen exists.
export function PlaceholderScreen({ title, children }: PlaceholderScreenProps) {
  return (
    <View style={styles.container}>
      <Text style={[textStyles.title, styles.title]}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  title: {
    fontSize: 20,
  },
});
