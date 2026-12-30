import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium';
import { Rubik_600SemiBold } from '@expo-google-fonts/rubik/600SemiBold';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { OpeningScreen } from '../components/OpeningScreen';
import { SessionProvider, useSession } from '../lib/session';
import { fonts, navigationTheme } from '../lib/theme';

// The phone's own opening stays up until our OpeningScreen is drawn, so
// nothing blank appears between the two.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SessionProvider>
      <ThemeProvider value={navigationTheme}>
        <RootNavigator />
      </ThemeProvider>
      <StatusBar style="light" />
    </SessionProvider>
  );
}

function RootNavigator() {
  const [fontsLoaded, fontsError] = useFonts({
    [fonts.title]: Rubik_600SemiBold,
    [fonts.body]: Figtree_500Medium,
  });
  const { session, isLoading, isRecovering } = useSession();
  // If a font fails, the app still opens, with the phone's own font.
  const isReady = !isLoading && (fontsLoaded || !!fontsError);
  // During "Forgot my password" the e-mail code already creates a session,
  // but the person only counts as signed in after choosing the new password.
  const isSignedIn = !!session && !isRecovering;

  useEffect(() => {
    if (isReady) {
      SplashScreen.hide();
    }
  }, [isReady]);

  // Waiting here also keeps the sign-in screen from flashing for people who
  // are already signed in.
  if (!isReady) {
    return <OpeningScreen onReady={() => SplashScreen.hide()} />;
  }

  // Stack.Protected: signed-out people only reach the (auth) screens and
  // signed-in people only reach the rest. When the session changes, Expo
  // Router moves to the first screen allowed. This only controls screens:
  // what each person can read or change is checked by the database (RLS).
  return (
    <Stack screenOptions={{ headerTitleStyle: { fontFamily: fonts.title } }}>
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="game/[id]/index" options={{ title: 'Página do jogo' }} />
        <Stack.Screen name="game/[id]/guide" options={{ title: 'Guia de platina' }} />
        <Stack.Screen name="connect-steam" options={{ title: 'Conectar a Steam' }} />
      </Stack.Protected>

      <Stack.Protected guard={!session}>
        <Stack.Screen name="(auth)/login" options={{ title: 'Entrar', headerShown: false }} />
        <Stack.Screen name="(auth)/signup" options={{ title: 'Criar conta' }} />
        <Stack.Screen name="(auth)/verify" options={{ title: 'Código de confirmação' }} />
        <Stack.Screen name="(auth)/forgot-password" options={{ title: 'Recuperar senha' }} />
      </Stack.Protected>

      {/* Reachable before the code is checked (no session) and while the
          new password is being saved (recovery session), never after. */}
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(auth)/reset-password" options={{ title: 'Nova senha' }} />
      </Stack.Protected>
    </Stack>
  );
}
