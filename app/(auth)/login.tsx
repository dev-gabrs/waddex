import { Feather } from '@react-native-vector-icons/feather';
import { Link, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
  type ViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '../../components/AppButton';
import { FormField } from '../../components/FormField';
import { Logo } from '../../components/Logo';
import { Sheet } from '../../components/Sheet';
import { signInErrorMessage } from '../../lib/auth-errors';
import { useKeyboardVisible } from '../../lib/keyboard';
import { supabase } from '../../lib/supabase';
import { colors, textStyles } from '../../lib/theme';
import { validateEmail } from '../../lib/validation';

// Gap between the main button and the keyboard.
const SPACE_ABOVE_KEYBOARD = 16;

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isKeyboardVisible = useKeyboardVisible();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const submitRef = useRef<ViewInstance>(null);
  const visibleHeight = useRef(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [triedSubmit, setTriedSubmit] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  // Paints both fields red: the message does not say which one is wrong.
  const [wrongCredentials, setWrongCredentials] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailError = triedSubmit ? validateEmail(email) : null;
  const passwordError = triedSubmit && !password ? 'Digite sua senha.' : null;

  async function handleSubmit() {
    setTriedSubmit(true);
    setFormError(null);
    setWrongCredentials(false);
    setNeedsConfirmation(false);
    if (validateEmail(email) || !password) {
      return;
    }

    // Closed so that a message at the top of the sheet is not off screen.
    Keyboard.dismiss();
    setIsSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setIsSubmitting(false);

    // On success there is nothing to do here: the session changes and the
    // root layout opens the tabs.
    if (error) {
      setFormError(signInErrorMessage(error));
      setWrongCredentials(error.code === 'invalid_credentials');
      setNeedsConfirmation(error.code === 'email_not_confirmed');
    }
  }

  // With the keyboard open, scrolls just enough for the main button (and the
  // fields right above it) to stay visible, even on small phones.
  function keepSubmitVisible() {
    const content = scrollRef.current?.getInnerViewRef();
    if (!isKeyboardVisible || !content) {
      return;
    }
    submitRef.current?.measureLayout(content, (_x, y, _width, height) => {
      const bottom = y + height + SPACE_ABOVE_KEYBOARD;
      scrollRef.current?.scrollTo({
        y: Math.max(0, bottom - visibleHeight.current),
        animated: false,
      });
    });
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView
        ref={scrollRef}
        bounces={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        onLayout={(event) => {
          visibleHeight.current = event.nativeEvent.layout.height;
          keepSubmitVisible();
        }}
        onContentSizeChange={keepSubmitVisible}
      >
        {/* Provisional: the logo stays in the middle until the mascot exists. Then
            it goes back to the top, with the mascot right above the sheet. */}
        <View style={styles.top}>
          {isKeyboardVisible ? null : (
            <View style={styles.logo}>
              <Logo width={232} />
            </View>
          )}
        </View>

        <Sheet title="Entrar" isLoading={isSubmitting}>
          {formError ? (
            <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.notice}>
              <Feather name="alert-triangle" size={20} color={colors.error} />
              <Text style={[textStyles.error, styles.noticeText]}>{formError}</Text>
            </View>
          ) : null}
          {needsConfirmation ? (
            <View style={styles.confirmation}>
              <AppButton
                title="Digitar o código de confirmação"
                variant="outline"
                onPress={() => router.push({ pathname: '/verify', params: { email: email.trim() } })}
              />
            </View>
          ) : null}

          <View style={styles.fields}>
            <FormField
              label="E-mail"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              placeholder="voce@exemplo.com"
              editable={!isSubmitting}
              error={emailError}
              isInvalid={wrongCredentials}
            />
            <FormField
              label="Senha"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="current-password"
              editable={!isSubmitting}
              error={passwordError}
              isInvalid={wrongCredentials}
            />
          </View>

          <View
            pointerEvents={isSubmitting ? 'none' : 'auto'}
            style={[styles.forgotPassword, isSubmitting && styles.disabled]}
          >
            <Link
              href={{ pathname: '/forgot-password', params: { email: email.trim() } }}
              style={[textStyles.link, styles.link]}
            >
              Esqueci minha senha
            </Link>
          </View>

          <View ref={submitRef} collapsable={false}>
            <AppButton
              title={isSubmitting ? 'Entrando' : 'Entrar'}
              isBusy={isSubmitting}
              onPress={handleSubmit}
            />
          </View>

          <View
            pointerEvents={isSubmitting ? 'none' : 'auto'}
            style={[styles.signUp, isSubmitting && styles.disabled]}
          >
            <Link href="/signup" replace style={[textStyles.body, styles.link]}>
              Não tenho conta: <Text style={textStyles.link}>criar conta</Text>
            </Link>
          </View>
        </Sheet>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  // Fills the screen, so the sheet stays at the bottom; scrolls when the
  // content is taller than the phone.
  content: {
    flexGrow: 1,
  },
  top: {
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center',
  },
  // Smallest gap around the logo, on phones where the content scrolls.
  logo: {
    paddingVertical: 32,
  },
  notice: {
    backgroundColor: colors.background,
    borderRadius: 14,
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  noticeText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
  },
  confirmation: {
    marginBottom: 14,
  },
  fields: {
    gap: 14,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
  },
  signUp: {
    alignSelf: 'center',
    marginTop: 6,
  },
  // The padding makes the touch area about 48 tall.
  link: {
    fontSize: 16,
    paddingVertical: 14,
  },
  disabled: {
    opacity: 0.5,
  },
});
