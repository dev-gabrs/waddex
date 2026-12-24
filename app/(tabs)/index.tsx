import { Link } from 'expo-router';

import { PlaceholderScreen } from '../../components/PlaceholderScreen';
import { textStyles } from '../../lib/theme';

export default function FeedScreen() {
  return (
    <PlaceholderScreen title="Feed">
      {/* TEMP: test link, remove when the real feed exists. */}
      <Link href={{ pathname: '/game/[id]', params: { id: 'exemplo' } }} style={textStyles.link}>
        Abrir jogo de exemplo
      </Link>
    </PlaceholderScreen>
  );
}
