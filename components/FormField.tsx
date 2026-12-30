import { Feather } from '@react-native-vector-icons/feather';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors, textStyles } from '../lib/theme';

type FormFieldProps = Omit<TextInputProps, 'style' | 'onFocus' | 'onBlur'> & {
  label: string;
  // Message under the field (validation error).
  error?: string | null;
  // Red border without a message, when the explanation is somewhere else.
  isInvalid?: boolean;
  // Message under the field (rule or status), shown when there is no error.
  hint?: string | null;
};

// Text field with a label and a message underneath. Password fields
// (secureTextEntry) also get a button that shows or hides the password.
export function FormField({
  label,
  error,
  isInvalid = false,
  hint,
  secureTextEntry = false,
  editable = true,
  ...inputProps
}: FormFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isTextHidden = secureTextEntry && !isPasswordVisible;

  return (
    <View style={[styles.container, !editable && styles.disabled]}>
      <Text style={[textStyles.body, styles.label]}>{label}</Text>
      <View>
        <TextInput
          style={[
            textStyles.body,
            styles.input,
            secureTextEntry && styles.passwordInput,
            isTextHidden && styles.hiddenText,
            isFocused && styles.inputFocused,
            (error || isInvalid) && styles.inputError,
          ]}
          accessibilityLabel={label}
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.accent}
          {...inputProps}
          editable={editable}
          secureTextEntry={isTextHidden}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Esconder senha' : 'Mostrar senha'}
            disabled={!editable}
            onPress={() => setIsPasswordVisible((current) => !current)}
            style={styles.eyeButton}
          >
            <Feather
              name="eye"
              size={22}
              color={isPasswordVisible ? colors.accent : colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={[textStyles.error, styles.message]}>{error}</Text>
      ) : hint ? (
        <Text style={[textStyles.body, styles.message, styles.hint]}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    fontSize: 16,
  },
  input: {
    backgroundColor: colors.background,
    borderColor: colors.textSecondary,
    borderRadius: 14,
    borderWidth: 1.5,
    fontSize: 16,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  // Leaves room for the eye button.
  passwordInput: {
    paddingRight: 52,
  },
  // Bigger dots while the password is hidden.
  hiddenText: {
    fontSize: 20,
    letterSpacing: 2,
  },
  // The shadow makes the border look thicker without moving the text.
  inputFocused: {
    borderColor: colors.accent,
    boxShadow: `0 0 0 1px ${colors.accent}`,
  },
  inputError: {
    borderColor: colors.error,
    boxShadow: 'none',
  },
  eyeButton: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    position: 'absolute',
    right: 2,
    top: 0,
    width: 48,
  },
  message: {
    fontSize: 13,
  },
  hint: {
    color: colors.textSecondary,
  },
});
