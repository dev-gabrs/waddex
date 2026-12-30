import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors } from '../lib/theme';

type LoadingBarProps = {
  // Position, size and track color. The height also rounds the corners.
  style: StyleProp<ViewStyle>;
};

const DURATION_MS = 1300;
// For people who asked their phone to reduce animations.
const REDUCED_MOTION_DURATION_MS = 4000;
// Size of the moving piece, compared to the whole bar.
const PIECE_RATIO = 0.4;

// Thin bar with a piece that keeps crossing it while something loads.
export function LoadingBar({ style }: LoadingBarProps) {
  const [width, setWidth] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  const pieceWidth = width * PIECE_RATIO;
  const translateX = useMemo(
    () => progress.interpolate({ inputRange: [0, 1], outputRange: [-pieceWidth, width] }),
    [progress, pieceWidth, width],
  );

  // Starts only after the bar was measured, so the piece crosses all of it
  // from the first lap.
  useEffect(() => {
    if (width === 0) {
      return;
    }
    let isMounted = true;
    let animation: Animated.CompositeAnimation | undefined;

    async function start() {
      const reduceMotion = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);
      if (!isMounted) {
        return;
      }
      animation = Animated.loop(
        Animated.timing(progress, {
          toValue: 1,
          duration: reduceMotion ? REDUCED_MOTION_DURATION_MS : DURATION_MS,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      );
      animation.start();
    }

    start();
    return () => {
      isMounted = false;
      animation?.stop();
    };
  }, [progress, width]);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Carregando"
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[styles.track, style]}
    >
      <Animated.View style={[styles.piece, { width: pieceWidth, transform: [{ translateX }] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: 3,
    overflow: 'hidden',
  },
  piece: {
    backgroundColor: colors.accent,
    borderRadius: 3,
    height: '100%',
  },
});
