import type { AuthError } from '@supabase/supabase-js';

import { PASSWORD_RULE_TEXT } from './validation';

// Turns Supabase Auth errors into Portuguese messages for the screens.
// Never say whether an e-mail already has an account.

const GENERIC_SIGNUP_ERROR = 'Não foi possível criar a conta. Confira os dados e tente de novo.';
const GENERIC_ERROR = 'Algo deu errado. Confira sua internet e tente de novo.';
const TOO_MANY_ATTEMPTS = 'Muitas tentativas seguidas. Espere um pouco e tente de novo.';

function isRateLimit(error: AuthError) {
  return (
    error.status === 429 ||
    error.code === 'over_request_rate_limit' ||
    error.code === 'over_email_send_rate_limit'
  );
}

// Messages the "Before User Created" hook can send (they come from the
// database function public.signup_validation_error, in
// supabase/migrations/20261208234010_auth_signup_validation.sql). The hook
// refuses a sign-up with HTTP 400 and the code "unknown" (tested on
// 2026-12-09), but other server errors can look the same. So a message is
// only shown as it is when it is EXACTLY one of these.
//
// WARNING: these 9 sentences must stay IDENTICAL here and in that function.
// If one changes in only one place, the person sees the generic sign-up
// error instead of the real reason.
const SIGNUP_HOOK_MESSAGES = new Set([
  'A data de nascimento é obrigatória.',
  'Data de nascimento inválida. Use o formato AAAA-MM-DD.',
  'Data de nascimento inválida.',
  'A data de nascimento não pode estar no futuro.',
  'É preciso ter pelo menos 14 anos para criar uma conta.',
  'O nome de usuário é obrigatório.',
  'Nome de usuário inválido. Use de 3 a 20 caracteres: letras, números, "." e "_". Não pode começar com "." nem ter ".." seguidos.',
  'Esse nome de usuário já está em uso.',
  'Nome de perfil inválido. Use até 30 caracteres: letras, números, espaço, "." e "_". Sem emoji e não pode ser só espaços.',
]);

function isSignUpHookMessage(error: AuthError) {
  return (
    error.status === 400 &&
    (!error.code || error.code === 'unknown') &&
    SIGNUP_HOOK_MESSAGES.has(error.message)
  );
}

export function signUpErrorMessage(error: AuthError) {
  if (error.code === 'weak_password') {
    return PASSWORD_RULE_TEXT;
  }
  if (isRateLimit(error)) {
    return TOO_MANY_ATTEMPTS;
  }
  if (isSignUpHookMessage(error)) {
    return error.message;
  }
  return GENERIC_SIGNUP_ERROR;
}

export function signInErrorMessage(error: AuthError) {
  if (error.code === 'invalid_credentials') {
    return 'E-mail ou senha incorretos. Confira os dois e tente de novo.';
  }
  if (error.code === 'email_not_confirmed') {
    return 'Seu e-mail ainda não foi confirmado. Digite o código que enviamos para ele.';
  }
  if (isRateLimit(error)) {
    return TOO_MANY_ATTEMPTS;
  }
  return GENERIC_ERROR;
}

export function verifyErrorMessage(error: AuthError) {
  if (isRateLimit(error)) {
    return TOO_MANY_ATTEMPTS;
  }
  if (error.code === 'otp_expired' || error.status === 403) {
    return 'Código errado ou vencido. Confira os números ou peça um novo código.';
  }
  return GENERIC_ERROR;
}

export function resendErrorMessage(error: AuthError) {
  if (isRateLimit(error)) {
    return 'Espere um pouco antes de pedir outro código.';
  }
  return GENERIC_ERROR;
}

// "Forgot my password", asking for the code. The answer must be the same
// whether or not the e-mail has an account. Supabase only applies the
// 60-second limit per person to e-mails that HAVE an account, so a "too many
// requests" answer could reveal that the account exists. Returns null when
// the screen should act as if the code was sent (success or rate limit), and
// a message only for problems that say nothing about the account (internet).
export function passwordResetRequestErrorMessage(error: AuthError) {
  if (isRateLimit(error)) {
    return null;
  }
  return GENERIC_ERROR;
}

export function updatePasswordErrorMessage(error: AuthError) {
  if (error.code === 'weak_password') {
    return PASSWORD_RULE_TEXT;
  }
  if (error.code === 'same_password') {
    return 'A senha nova precisa ser diferente da antiga.';
  }
  if (isRateLimit(error)) {
    return TOO_MANY_ATTEMPTS;
  }
  return GENERIC_ERROR;
}
