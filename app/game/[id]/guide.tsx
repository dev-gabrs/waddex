import { useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';

import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import { textStyles } from '../../../lib/theme';

export default function GuideScreen() {
  const { id } = useLocalSearchParams<'/game/[id]/guide'>();

  return (
    <PlaceholderScreen title="Guia de platina">
      <Text style={textStyles.body}>id: {id}</Text>
    </PlaceholderScreen>
  );
}
