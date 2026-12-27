import axios from "axios";
import { LOGIN_ENDPOINT, MFA_VERIFY_ENDPOINT } from "@/constants/endpoints";
import { apiClient } from "@/lib/api/axios";
import type { AdminActor } from "@/types/next-auth";

export interface AuthenticatedOperator {
  id: string;
  email: string;
  name: string;
  actor: AdminActor;
  role: string;
  accessToken?: string;
}

export type OperatorAuthResult =
  | { status: "authenticated"; operator: AuthenticatedOperator }
  | { status: "mfaRequired"; email: string; message?: string }
  | { status: "invalid" }
  | { status: "error" };

export type MfaVerifyResult =
  | { status: "authenticated"; operator: AuthenticatedOperator }
  | { status: "invalid" }
  | { status: "error" };

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function pickString(...values: unknown[]): string | undefined {
  for (const val of values) {
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
  }
  return undefined;
}

function parseOperatorResponse(
  root: Record<string, unknown> | null,
  fallbackEmail: string
): AuthenticatedOperator | null {
  if (!root) {
    return null;
  }

  const payload = asRecord(root.data) ?? root;
  const userObj =
    asRecord(payload.user) ??
    asRecord(root.user) ??
    asRecord(payload.operator) ??
    asRecord(root.operator) ??
    payload;

  const accessToken = pickString(
    payload.accessToken,
    payload.access_token,
    payload.token,
    root.accessToken,
    root.access_token,
    root.token
  );

  const userId = pickString(
    userObj.id,
    userObj._id,
    userObj.userId,
    userObj.email,
    fallbackEmail
  );

  if (!accessToken && !pickString(userObj.id, userObj._id, userObj.userId)) {
    return null;
  }

  const resolvedEmail = pickString(userObj.email) ?? fallbackEmail;
  const name =
    pickString(userObj.name, userObj.fullName, userObj.username) ??
    resolvedEmail;
  const role = pickString(userObj.role, payload.role) ?? "Admin";
  const actor: AdminActor = userObj.actor === "ADM-02" ? "ADM-02" : "ADM-01";

  return {
    id: userId ?? resolvedEmail,
    email: resolvedEmail,
    name,
    actor,
    role,
    accessToken,
  };
}

async function postAuthJson(
  endpoint: string,
  body: Record<string, string>
): Promise<{
  ok: boolean;
  status: number;
  data: Record<string, unknown> | null;
}> {
  try {
    const response = await apiClient.post<unknown>(endpoint, body);
    return {
      ok: true,
      status: response.status,
      data: asRecord(response.data),
    };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      return {
        ok: false,
        status: error.response.status,
        data: asRecord(error.response.data),
      };
    }
    return {
      ok: false,
      status: 500,
      data: null,
    };
  }
}

/**
 * Authenticates an operator via POST `LOGIN_ENDPOINT`
 * sending `{ email, password }`. Returns `mfaRequired` when email MFA is required.
 */
export async function authenticateOperator(
  emailInput: string,
  passwordInput: string
): Promise<OperatorAuthResult> {
  const email = emailInput.trim();
  if (!email || !passwordInput) {
    return { status: "invalid" };
  }

  try {
    const res = await postAuthJson(LOGIN_ENDPOINT, {
      email,
      password: passwordInput,
    });

    if (!res.ok) {
      return { status: res.status >= 500 ? "error" : "invalid" };
    }

    if (!res.data) {
      return { status: "invalid" };
    }

    const payload = asRecord(res.data.data) ?? res.data;
    if (res.data.mfaRequired === true || payload.mfaRequired === true) {
      return {
        status: "mfaRequired",
        email: pickString(payload.email, res.data.email) ?? email,
        message: pickString(payload.message, res.data.message),
      };
    }

    const operator = parseOperatorResponse(res.data, email);
    return operator
      ? { status: "authenticated", operator }
      : { status: "invalid" };
  } catch {
    return { status: "error" };
  }
}

/**
 * Completes email MFA verification via POST `MFA_VERIFY_ENDPOINT`
 * sending `{ email, code }`.
 */
export async function verifyOperatorMfa(
  emailInput: string,
  codeInput: string
): Promise<MfaVerifyResult> {
  const email = emailInput.trim();
  const code = codeInput.trim();
  if (!email || !code) {
    return { status: "invalid" };
  }

  try {
    const res = await postAuthJson(MFA_VERIFY_ENDPOINT, {
      email,
      code,
    });

    if (!res.ok) {
      return { status: res.status >= 500 ? "error" : "invalid" };
    }

    const operator = parseOperatorResponse(res.data, email);
    return operator
      ? { status: "authenticated", operator }
      : { status: "invalid" };
  } catch {
    return { status: "error" };
  }
}
