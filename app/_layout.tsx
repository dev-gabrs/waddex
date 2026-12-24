import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { SessionProvider, useSession } from '../lib/session';

// Keep the opening screen up until we know whether someone is signed in,
// so the sign-in screen does not flash for people who already are
// (pattern from the Expo Router authentication docs).
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SessionProvider>
      <RootNavigator />
      <StatusBar style="auto" />
    </SessionProvider>
  );
}

function RootNavigator() {
  const { session, isLoading, isRecovering } = useSession();
  // During "Forgot my password" the e-mail code already creates a session,
  // but the person only counts as signed in after choosing the new password.
  const isSignedIn = !!session && !isRecovering;

  useEffect(() => {
    if (!isLoading) {
      SplashScreen.hide();
    }
  }, [isLoading]);

  // Stack.Protected: signed-out people only reach the (auth) screens and
  // signed-in people only reach the rest. When the session changes, Expo
  // Router moves to the first screen allowed. This only controls screens:
  // what each person can read or change is checked by the database (RLS).
  return (
    <Stack>
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="game/[id]/index" options={{ title: 'Página do jogo' }} />
        <Stack.Screen name="game/[id]/guide" options={{ title: 'Guia de platina' }} />
        <Stack.Screen name="connect-steam" options={{ title: 'Conectar a Steam' }} />
      </Stack.Protected>

      <Stack.Protected guard={!session}>
        <Stack.Screen name="(auth)/login" options={{ title: 'Entrar' }} />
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
