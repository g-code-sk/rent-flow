export const UNAUTHENTICATED_MESSAGE = 'Najprv sa prihláste.';

export const AUTH_MESSAGES = {
  password: 'Heslo musí mať aspoň 8 znakov a aspoň jeden špeciálny znak.',
  duplicateEmail: 'Účet s týmto e-mailom už existuje.',
  invalidEmail: 'Zadajte platný e-mail.',
  nameRequired: 'Zadajte meno.',
  nameTooLong: 'Meno môže mať najviac 80 znakov.',
  passwordTooLong: 'Heslo môže mať najviac 128 znakov.',
  invalidInput: 'Neplatné údaje.',
} as const;

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
}
