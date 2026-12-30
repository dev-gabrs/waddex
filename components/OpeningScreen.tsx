import { StyleSheet, View } from 'react-native';

import { colors } from '../lib/theme';
import { LoadingBar } from './LoadingBar';
import { Logo } from './Logo';

type OpeningScreenProps = {
  // Called when the logo is on screen, so the native opening can go away.
  onReady: () => void;
};

// Shown while the saved session and the fonts load. It has no text because
// the fonts are not ready yet.
export function OpeningScreen({ onReady }: OpeningScreenProps) {
  return (
    <View style={styles.container}>
      {/* Empty on purpose: the mascot goes here. */}
      <View style={styles.mascotSpace} />
      <Logo width={264} onLoadEnd={onReady} />
      <LoadingBar style={styles.bar} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 24,
  },
  mascotSpace: {
    height: 164,
    marginBottom: 28,
    width: 164,
  },
  bar: {
    backgroundColor: colors.card,
    height: 6,
    marginTop: 36,
    width: 160,
  },
});
