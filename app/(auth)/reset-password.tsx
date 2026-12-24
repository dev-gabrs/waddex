import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text } from 'react-native';

import { AppButton } from '../../components/AppButton';
import { FormField } from '../../components/FormField';
import {
  passwordResetRequestErrorMessage,
  updatePasswordErrorMessage,
  verifyErrorMessage,
} from '../../lib/auth-errors';
import { useResendCooldown } from '../../lib/resend-cooldown';
import { useSession } from '../../lib/session';
import { supabase } from '../../lib/supabase';
import { colors, textStyles } from '../../lib/theme';
import {
  OTP_LENGTH,
  PASSWORD_RULE_TEXT,
  validateOtp,
  validatePassword,
  validatePasswordConfirmation,
} from '../../lib/validation';

// What is still missing. If a step fails, the button tries again from it:
// "verify" checks the code, "update" saves the new password, and
// "signOutOthers" signs the account out of the other phones.
type Step = 'verify' | 'update' | 'signOutOthers';

const SIGN_OUT_OTHERS_ERROR =
  'Sua senha foi trocada, mas não conseguimos desconectar os outros aparelhos. Confira sua internet e toque em "Tentar de novo".';

export default function ResetPasswordScreen() {
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const { startPasswordRecovery, endPasswordRecovery, cancelPasswordRecovery } = useSession();
  const [step, setStep] = useState<Step>('verify');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [triedSubmit, setTriedSubmit] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState('Se o e-mail tiver conta, enviamos um código.');
  const [isSubmitting, setIsSubmitting] = useState(false);
  // A code was just sent by the previous screen, so the resend button waits.
  const cooldown = useResendCooldown(true);

  const codeError = step === 'verify' ? validateOtp(code) : null;
  const passwordError = step === 'signOutOthers' ? null : validatePassword(password);
  const confirmationError =
    step === 'signOutOthers' ? null : validatePasswordConfirmation(password, confirmation);

  async function handleSubmit() {
    setTriedSubmit(true);
    setFormError(null);
    if (codeError || passwordError || confirmationError) {
      return;
    }

    setIsSubmitting(true);
    try {
      let current = step;

      if (current === 'verify') {
        // Before the code is checked: the session it creates must not open
        // the tabs until the new password is saved.
        await startPasswordRecovery();
        const { error } = await supabase.auth.verifyOtp({ email, token: code, type: 'recovery' });
        if (error) {
          await endPasswordRecovery(); // no session was created
          setFormError(verifyErrorMessage(error));
          return;
        }
        current = 'update';
        setStep(current);
      }

      if (current === 'update') {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
          setFormError(updatePasswordErrorMessage(error));
          return;
        }
        current = 'signOutOthers';
        setStep(current);
      }

      // Anyone who entered with the old password on another phone is
      // signed out. This phone stays signed in.
      const { error } = await supabase.auth.signOut({ scope: 'others' });
      if (error) {
        setFormError(SIGN_OUT_OTHERS_ERROR);
        return;
      }

      // Done: the root layout now opens the tabs.
      await endPasswordRecovery();
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResend() {
    setFormError(null);
    cooldown.restart();
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    const message = error ? passwordResetRequestErrorMessage(error) : null;
    if (message) {
      setFormError(message);
      return;
    }
    setNotice('Se o e-mail tiver conta, enviamos um novo código. Só o código mais novo vale.');
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      {/* After the code is checked there is no going back: only finishing or
          "Cancelar e sair". */}
      <Stack.Screen
        options={{ headerBackVisible: step === 'verify', gestureEnabled: step === 'verify' }}
      />

      {step === 'verify' ? (
        <>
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
            error={triedSubmit ? codeError : null}
          />
        </>
      ) : (
        <Text style={textStyles.body}>Código confirmado.</Text>
      )}

      {step !== 'signOutOthers' ? (
        <>
          <FormField
            label="Nova senha"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            error={triedSubmit ? passwordError : null}
            hint={PASSWORD_RULE_TEXT}
          />
          <FormField
            label="Confirme a nova senha"
            value={confirmation}
            onChangeText={setConfirmation}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            error={triedSubmit ? confirmationError : null}
          />
        </>
      ) : null}

      {formError ? <Text style={textStyles.error}>{formError}</Text> : null}

      {isSubmitting ? (
        <ActivityIndicator color={colors.accent} />
      ) : (
        <AppButton
          title={step === 'signOutOthers' ? 'Tentar de novo' : 'Trocar senha'}
          onPress={handleSubmit}
        />
      )}

      {step === 'verify' ? (
        <AppButton
          title={
            cooldown.secondsLeft > 0
              ? `Reenviar código (${cooldown.secondsLeft}s)`
              : 'Reenviar código'
          }
          onPress={handleResend}
          disabled={cooldown.secondsLeft > 0 || !email || isSubmitting}
        />
      ) : (
        <AppButton title="Cancelar e sair" onPress={cancelPasswordRecovery} disabled={isSubmitting} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 16,
  },
});
