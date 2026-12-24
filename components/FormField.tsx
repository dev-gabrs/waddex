import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors, textStyles } from '../lib/theme';

type FormFieldProps = TextInputProps & {
  label: string;
  // Message under the field (validation error).
  error?: string | null;
  // Message under the field (rule or status), shown when there is no error.
  hint?: string | null;
};

// Text field with a label and a message underneath.
export function FormField({ label, error, hint, style, ...inputProps }: FormFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={[textStyles.body, styles.label]}>{label}</Text>
      <TextInput
        style={[textStyles.body, styles.input, error ? styles.inputError : null, style]}
        accessibilityLabel={label}
        placeholderTextColor={colors.textSecondary}
        selectionColor={colors.accent}
        {...inputProps}
      />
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
    gap: 4,
  },
  label: {
    fontSize: 14,
  },
  input: {
    borderWidth: 1,
    backgroundColor: colors.card,
    borderColor: colors.textSecondary,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 16,
  },
  inputError: {
    borderColor: colors.error,
  },
  message: {
    fontSize: 13,
  },
  hint: {
    color: colors.textSecondary,
  },
});
