import { isEmail } from 'class-validator';
import { AUTH_MESSAGES } from './auth.constants';

const SPECIAL_CHARACTER = /[^\p{L}\p{N}]/u;

type ValidationFailure = {
  ok: false;
  code: string;
  message: string;
};

type SignInSuccess = {
  ok: true;
  data: { email: string; password: string };
};

type RegisterSuccess = {
  ok: true;
  data: { name: string; email: string; password: string };
};

function validateEmail(raw: unknown): { ok: true; email: string } | ValidationFailure {
  if (typeof raw !== 'string') {
    return { ok: false, code: 'INVALID_EMAIL', message: AUTH_MESSAGES.invalidEmail };
  }
  const normalized = raw.trim().toLowerCase();
  if (!isEmail(normalized)) {
    return { ok: false, code: 'INVALID_EMAIL', message: AUTH_MESSAGES.invalidEmail };
  }
  return { ok: true, email: normalized };
}

function validatePassword(raw: unknown): { ok: true; password: string } | ValidationFailure {
  if (typeof raw !== 'string' || raw.length < 8) {
    return { ok: false, code: 'PASSWORD_TOO_SHORT', message: AUTH_MESSAGES.password };
  }
  if (raw.length > 128) {
    return { ok: false, code: 'PASSWORD_TOO_LONG', message: AUTH_MESSAGES.passwordTooLong };
  }
  if (!SPECIAL_CHARACTER.test(raw)) {
    return { ok: false, code: 'PASSWORD_MISSING_SPECIAL_CHARACTER', message: AUTH_MESSAGES.password };
  }
  return { ok: true, password: raw };
}

export function validateSignInPayload(body: { email?: unknown; password?: unknown } | undefined): SignInSuccess | ValidationFailure {
  const emailResult = validateEmail(body?.email);
  if (!emailResult.ok) {
    return emailResult;
  }

  const passwordResult = validatePassword(body?.password);
  if (!passwordResult.ok) {
    return passwordResult;
  }

  return { ok: true, data: { email: emailResult.email, password: passwordResult.password } };
}

export function validateRegisterPayload(
  body: { name?: unknown; email?: unknown; password?: unknown } | undefined,
): RegisterSuccess | ValidationFailure {
  if (typeof body?.name !== 'string' || body.name.trim().length < 1) {
    return { ok: false, code: 'NAME_REQUIRED', message: AUTH_MESSAGES.nameRequired };
  }

  const name = body.name.trim();
  if (name.length > 80) {
    return { ok: false, code: 'NAME_TOO_LONG', message: AUTH_MESSAGES.nameTooLong };
  }

  const emailResult = validateEmail(body.email);
  if (!emailResult.ok) {
    return emailResult;
  }

  const passwordResult = validatePassword(body.password);
  if (!passwordResult.ok) {
    return passwordResult;
  }

  return { ok: true, data: { name, email: emailResult.email, password: passwordResult.password } };
}
