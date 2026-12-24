import { Link } from 'expo-router';

import { AppButton } from '../../components/AppButton';
import { PlaceholderScreen } from '../../components/PlaceholderScreen';
import { supabase } from '../../lib/supabase';
import { textStyles } from '../../lib/theme';

export default function ProfileScreen() {
  return (
    <PlaceholderScreen title="Perfil">
      {/* TEMP: test link, remove when the real profile exists. */}
      <Link href="/connect-steam" style={textStyles.link}>
        Conectar a Steam
      </Link>
      {/* After signing out, the root layout sends the person to "Entrar". */}
      <AppButton title="Sair" onPress={() => supabase.auth.signOut({ scope: 'local' })} />
    </PlaceholderScreen>
  );
}
