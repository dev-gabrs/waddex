import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Button, ScrollView, StyleSheet, Text } from 'react-native';

import { FormField } from '../../components/FormField';
import { passwordResetRequestErrorMessage } from '../../lib/auth-errors';
import { supabase } from '../../lib/supabase';
import { OTP_LENGTH, validateEmail } from '../../lib/validation';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  // The "Entrar" screen passes along the e-mail the person already typed.
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [triedSubmit, setTriedSubmit] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailError = triedSubmit ? validateEmail(email) : null;

  async function handleSubmit() {
    setTriedSubmit(true);
    setFormError(null);
    if (validateEmail(email)) {
      return;
    }

    const trimmedEmail = email.trim();
    setIsSubmitting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail);
    setIsSubmitting(false);

    const message = error ? passwordResetRequestErrorMessage(error) : null;
    if (message) {
      setFormError(message);
      return;
    }

    // Same path whether or not the e-mail has an account.
    router.push({ pathname: '/reset-password', params: { email: trimmedEmail } });
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text>
        Digite o e-mail da sua conta. Se ele tiver conta, enviamos um código de {OTP_LENGTH} números
        para você criar uma senha nova.
      </Text>

      <FormField
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        error={emailError}
      />

      {formError ? <Text style={styles.formError}>{formError}</Text> : null}

      {isSubmitting ? <ActivityIndicator /> : <Button title="Enviar código" onPress={handleSubmit} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 16,
  },
  formError: {
    color: '#c00',
  },
});
