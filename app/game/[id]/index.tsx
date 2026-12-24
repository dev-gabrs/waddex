import { Link, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';

import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import { textStyles } from '../../../lib/theme';

export default function GameScreen() {
  const { id } = useLocalSearchParams<'/game/[id]'>();

  return (
    <PlaceholderScreen title="Página do jogo">
      <Text style={textStyles.body}>id: {id}</Text>
      {/* TEMP: test link, remove when the real game page exists. */}
      <Link href={{ pathname: '/game/[id]/guide', params: { id } }} style={textStyles.link}>
        Abrir guia de platina
      </Link>
    </PlaceholderScreen>
  );
}
