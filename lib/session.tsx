import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { supabase } from './supabase';

// Saved on the phone while a password reset is in progress. Only a marker
// ("1"), nothing secret.
const RECOVERY_MARKER_KEY = 'pingdex.password-recovery';

type SessionContextValue = {
  session: Session | null;
  // true while the saved session is being read from the phone at startup.
  isLoading: boolean;
  // true during "Forgot my password": the e-mail code creates a session,
  // but the person must not reach the tabs before choosing the new password.
  isRecovering: boolean;
  // Call BEFORE checking the reset code, so the session it creates never
  // opens the tabs.
  startPasswordRecovery: () => Promise<void>;
  // Call when the reset is over: password changed (opens the tabs), or the
  // code was refused (no session was created).
  endPasswordRecovery: () => Promise<void>;
  // Gives up a reset that already checked the code: signs out of this phone.
  cancelPasswordRecovery: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

// Shares the login session with every screen. Supabase reads the saved
// session at startup and tells us about every change (sign in, sign out,
// token refresh) through onAuthStateChange.
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRecovering, setIsRecovering] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let unsubscribe: (() => void) | undefined;

    async function start() {
      // The app was closed in the middle of a password reset: the saved
      // session came from the e-mail code, and the password was never
      // changed. Sign out of this phone before showing any screen.
      if (await AsyncStorage.getItem(RECOVERY_MARKER_KEY)) {
        await supabase.auth.signOut({ scope: 'local' });
        await AsyncStorage.removeItem(RECOVERY_MARKER_KEY);
      }
      if (!isMounted) {
        return;
      }
      const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
        setSession(newSession);
        setIsLoading(false);
      });
      unsubscribe = () => data.subscription.unsubscribe();
    }

    start();
    return () => {
      isMounted = false;
      unsubscribe?.();
    };
  }, []);

  async function startPasswordRecovery() {
    setIsRecovering(true);
    await AsyncStorage.setItem(RECOVERY_MARKER_KEY, '1');
  }

  async function endPasswordRecovery() {
    await AsyncStorage.removeItem(RECOVERY_MARKER_KEY);
    setIsRecovering(false);
  }

  async function cancelPasswordRecovery() {
    // Sign out first: if the app closes in between, the marker is still
    // there and the next start signs out again (harmless).
    await supabase.auth.signOut({ scope: 'local' });
    await endPasswordRecovery();
  }

  return (
    <SessionContext
      value={{
        session,
        isLoading,
        isRecovering,
        startPasswordRecovery,
        endPasswordRecovery,
        cancelPasswordRecovery,
      }}
    >
      {children}
    </SessionContext>
  );
}

export function useSession() {
  const value = use(SessionContext);
  if (!value) {
    throw new Error('useSession must be used inside <SessionProvider>.');
  }
  return value;
}
