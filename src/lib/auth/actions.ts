"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { sanitizeCallbackUrl } from "@/lib/auth/callback-url";
import {
  AuthBackendError,
  InvalidMfaCodeError,
  MfaRequiredError,
} from "@/lib/auth/errors";

export type LoginErrorKey =
  | "invalidCredentials"
  | "invalidMfaCode"
  | "loginError";

export type LoginActionState =
  | {
      step: "credentials";
      error?: LoginErrorKey;
    }
  | {
      step: "mfa";
      email: string;
      infoMessage?: string;
      error?: LoginErrorKey;
    }
  | null;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Handles both steps of operator login via NextAuth's Credentials provider:
 * 1) Email + password verification (returns `step: "mfa"` when email MFA is required).
 * 2) Email MFA code verification via `/auth/mfa/verify`, then signs in and redirects.
 */
export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const stepValue = formData.get("step");
  const emailValue = formData.get("email");
  const passwordValue = formData.get("password");
  const codeValue = formData.get("code");
  const callbackValue = formData.get("callbackUrl");

  const step = stepValue === "mfa" ? "mfa" : "credentials";
  const email = typeof emailValue === "string" ? emailValue.trim() : "";
  const password = typeof passwordValue === "string" ? passwordValue : "";
  const code = typeof codeValue === "string" ? codeValue.trim() : "";
  const redirectTo = sanitizeCallbackUrl(callbackValue);

  if (step === "mfa") {
    if (!EMAIL_REGEX.test(email)) {
      return { step: "credentials", error: "invalidCredentials" };
    }
    if (!code) {
      return { step: "mfa", email, error: "invalidMfaCode" };
    }

    try {
      await signIn("credentials", {
        email,
        code,
        redirectTo,
      });
      return null;
    } catch (error) {
      if (error instanceof InvalidMfaCodeError) {
        return { step: "mfa", email, error: "invalidMfaCode" };
      }
      if (error instanceof AuthBackendError) {
        return { step: "mfa", email, error: "loginError" };
      }
      if (error instanceof AuthError) {
        return {
          step: "mfa",
          email,
          error:
            error.type === "CredentialsSignin" ||
            error.type === "CallbackRouteError"
              ? "invalidMfaCode"
              : "loginError",
        };
      }
      throw error;
    }
  }

  if (!EMAIL_REGEX.test(email) || password.length < 6) {
    return { step: "credentials", error: "invalidCredentials" };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo,
    });
    return null;
  } catch (error) {
    if (error instanceof MfaRequiredError) {
      return {
        step: "mfa",
        email: error.email,
        infoMessage: error.mfaMessage,
      };
    }
    if (error instanceof AuthBackendError) {
      return { step: "credentials", error: "loginError" };
    }
    if (error instanceof AuthError) {
      if (
        error.type === "CredentialsSignin" ||
        error.type === "CallbackRouteError"
      ) {
        return { step: "credentials", error: "invalidCredentials" };
      }
      return { step: "credentials", error: "loginError" };
    }
    throw error;
  }
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}
