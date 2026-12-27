import { CredentialsSignin } from "next-auth";

/**
 * Thrown by Credentials `authorize()` when the backend requires email MFA
 * verification before issuing an access token.
 */
export class MfaRequiredError extends CredentialsSignin {
  code = "mfa_required";
  readonly email: string;
  readonly mfaMessage?: string;

  constructor(email: string, mfaMessage?: string) {
    super("MFA verification required");
    this.email = email;
    this.mfaMessage = mfaMessage;
  }
}

/**
 * Thrown when the submitted email MFA verification code is invalid or expired.
 */
export class InvalidMfaCodeError extends CredentialsSignin {
  code = "invalid_mfa_code";
}

/**
 * Thrown when the authentication backend is unreachable or returns a 5xx error.
 */
export class AuthBackendError extends CredentialsSignin {
  code = "auth_backend_error";
}
