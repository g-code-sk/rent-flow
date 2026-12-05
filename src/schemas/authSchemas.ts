import { z } from "zod";

export const passwordMessage = "Heslo musí mať aspoň 8 znakov a aspoň jeden špeciálny znak.";
export const duplicateEmailMessage = "Účet s týmto e-mailom už existuje.";
export const invalidEmailMessage = "Zadajte platný e-mail.";
export const nameRequiredMessage = "Zadajte meno.";
export const nameTooLongMessage = "Meno môže mať najviac 80 znakov.";
export const passwordTooLongMessage = "Heslo môže mať najviac 128 znakov.";
export const invalidInputMessage = "Neplatné údaje.";
export const invalidCredentialsMessage = "Nesprávny e-mail alebo heslo.";
export const registerFailedMessage = "Registrácia sa nepodarila. Skúste to znova.";
export const signInFailedMessage = "Prihlásenie sa nepodarilo. Skúste to znova.";
export const signOutFailedMessage = "Odhlásenie sa nepodarilo. Skúste to znova.";

const specialCharacter = /[^\p{L}\p{N}]/u;

export const registerSchema = z.object({
   name: z.string().trim().min(1, nameRequiredMessage).max(80, nameTooLongMessage),
   email: z.string().trim().toLowerCase().pipe(z.email(invalidEmailMessage)),
   password: z
      .string()
      .min(8, passwordMessage)
      .max(128, passwordTooLongMessage)
      .regex(specialCharacter, passwordMessage),
});

export type RegisterBody = z.infer<typeof registerSchema>;

export const signInSchema = z.object({
   email: z.string().trim().toLowerCase().pipe(z.email(invalidEmailMessage)),
   password: z
      .string()
      .min(8, passwordMessage)
      .max(128, passwordTooLongMessage)
      .regex(specialCharacter, passwordMessage),
});

export type SignInBody = z.infer<typeof signInSchema>;

type AuthField = "name" | "email" | "password";

const authErrors: Record<string, { message: string; field?: AuthField }> = {
   USER_ALREADY_EXISTS: { message: duplicateEmailMessage, field: "email" },
   USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: { message: duplicateEmailMessage, field: "email" },
   INVALID_EMAIL: { message: invalidEmailMessage, field: "email" },
   INVALID_EMAIL_OR_PASSWORD: { message: invalidCredentialsMessage },
   USER_NOT_FOUND: { message: invalidCredentialsMessage },
   CREDENTIAL_ACCOUNT_NOT_FOUND: { message: invalidCredentialsMessage },
   INVALID_PASSWORD: { message: passwordMessage, field: "password" },
   PASSWORD_TOO_SHORT: { message: passwordMessage, field: "password" },
   PASSWORD_TOO_LONG: { message: passwordTooLongMessage, field: "password" },
   PASSWORD_MISSING_SPECIAL_CHARACTER: { message: passwordMessage, field: "password" },
   NAME_REQUIRED: { message: nameRequiredMessage, field: "name" },
   NAME_TOO_LONG: { message: nameTooLongMessage, field: "name" },
   VALIDATION_ERROR: { message: invalidInputMessage },
   MISSING_FIELD: { message: invalidInputMessage },
};

const slovakMessages = new Set<string>([
   passwordMessage,
   duplicateEmailMessage,
   invalidEmailMessage,
   nameRequiredMessage,
   nameTooLongMessage,
   passwordTooLongMessage,
   invalidInputMessage,
   invalidCredentialsMessage,
   registerFailedMessage,
   signInFailedMessage,
   signOutFailedMessage,
]);

export function getAuthErrorMessage(
   code: string | undefined,
   message: string | undefined,
   fallback = registerFailedMessage,
): string {
   if (message && slovakMessages.has(message)) {
      return message;
   }

   const entry = code ? authErrors[code] : undefined;
   if (entry) {
      return entry.message;
   }

   if (message && /[áäčďéíĺľňóôŕšťúýž]/i.test(message)) {
      return message;
   }

   return fallback;
}

export function getAuthErrorField(code: string | undefined): AuthField | undefined {
   if (!code) {
      return undefined;
   }

   return authErrors[code]?.field;
}

function getPasswordErrorCode(value: unknown): string {
   if (typeof value === "string" && value.length > 128) {
      return "PASSWORD_TOO_LONG";
   }
   if (typeof value !== "string" || value.length < 8) {
      return "PASSWORD_TOO_SHORT";
   }
   return "PASSWORD_MISSING_SPECIAL_CHARACTER";
}

export function getRegisterErrorCode(field: PropertyKey | undefined, value: unknown): string {
   if (field === "email") {
      return "INVALID_EMAIL";
   }

   if (field === "password") {
      return getPasswordErrorCode(value);
   }

   if (field === "name") {
      return typeof value === "string" && value.trim().length > 80 ? "NAME_TOO_LONG" : "NAME_REQUIRED";
   }

   return "VALIDATION_ERROR";
}

export function getSignInErrorCode(field: PropertyKey | undefined, value: unknown): string {
   if (field === "email") {
      return "INVALID_EMAIL";
   }

   if (field === "password") {
      return getPasswordErrorCode(value);
   }

   return "VALIDATION_ERROR";
}
