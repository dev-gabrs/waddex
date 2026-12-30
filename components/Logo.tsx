import { Image } from 'react-native';

type LogoProps = {
  width: number;
  // Called when the image is on screen, or when it fails to load.
  onLoadEnd?: () => void;
};

// Width divided by height of assets/logo-dark.png.
const ASPECT_RATIO = 2621 / 644;

export function Logo({ width, onLoadEnd }: LogoProps) {
  return (
    <Image
      source={require('../assets/logo-dark.png')}
      style={{ width, height: width / ASPECT_RATIO }}
      resizeMode="contain"
      accessibilityLabel="Waddex"
      onLoadEnd={onLoadEnd}
    />
  );
}
