import { useEffect, useState } from 'react';

// Supabase sends at most one e-mail per person every 60 seconds
// (project setting, see the Supabase dashboard checklist).
const RESEND_COOLDOWN_SECONDS = 60;

// Wait before the "Resend code" button can be used again. Shared by the
// screens that send a code by e-mail. startWaiting: a code was just sent.
export function useResendCooldown(startWaiting: boolean) {
  const [secondsLeft, setSecondsLeft] = useState(startWaiting ? RESEND_COOLDOWN_SECONDS : 0);

  // Counts the wait down, one second at a time.
  useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  return {
    secondsLeft,
    restart: () => setSecondsLeft(RESEND_COOLDOWN_SECONDS),
  };
}
