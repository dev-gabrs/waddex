import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text } from 'react-native';

import { AppButton } from '../../components/AppButton';
import { FormField } from '../../components/FormField';
import { resendErrorMessage, verifyErrorMessage } from '../../lib/auth-errors';
import { useResendCooldown } from '../../lib/resend-cooldown';
import { supabase } from '../../lib/supabase';
import { colors, textStyles } from '../../lib/theme';
import { OTP_LENGTH, validateOtp } from '../../lib/validation';

export default function VerifyScreen() {
  // fromSignup: a code was just sent, so the resend button starts waiting.
  const { email = '', fromSignup } = useLocalSearchParams<{ email?: string; fromSignup?: string }>();
  const [code, setCode] = useState('');
  const [triedSubmit, setTriedSubmit] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState(
    fromSignup
      ? 'Se o e-mail ainda não tiver conta, enviamos um código.'
      : 'Digite o código que enviamos para o seu e-mail. Se ele não chegou ou venceu, peça outro.',
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const cooldown = useResendCooldown(!!fromSignup);

  const codeError = triedSubmit ? validateOtp(code) : null;

  async function handleVerify() {
    setTriedSubmit(true);
    setFormError(null);
    if (validateOtp(code)) {
      return;
    }

    setIsSubmitting(true);
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: 'signup' });
    setIsSubmitting(false);

    // On success the session changes and the root layout opens the tabs.
    if (error) {
      setFormError(verifyErrorMessage(error));
    }
  }

  async function handleResend() {
    setFormError(null);
    cooldown.restart();
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    if (error) {
      setFormError(resendErrorMessage(error));
      return;
    }
    setNotice('Se o e-mail tiver uma conta esperando confirmação, enviamos um novo código.');
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={textStyles.body}>{notice}</Text>
      <Text style={textStyles.body}>{email}</Text>

      <FormField
        label="Código"
        value={code}
        onChangeText={(value) => setCode(value.replace(/\D/g, ''))}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        maxLength={OTP_LENGTH}
        placeholder={'0'.repeat(OTP_LENGTH)}
        error={codeError}
      />

      {formError ? <Text style={textStyles.error}>{formError}</Text> : null}

      {isSubmitting ? <ActivityIndicator color={colors.accent} /> : <AppButton title="Confirmar" onPress={handleVerify} />}

      <AppButton
        title={
          cooldown.secondsLeft > 0 ? `Reenviar código (${cooldown.secondsLeft}s)` : 'Reenviar código'
        }
        onPress={handleResend}
        disabled={cooldown.secondsLeft > 0 || !email}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 16,
  },
});
