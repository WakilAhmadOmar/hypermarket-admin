"use client";

import { MFA_VERIFY_ENDPOINT } from "@/constants/endpoints";
import {
  useUpdateMutation,
  type UpdateMutationOptions,
} from "../useUpdateMutation";

export interface MfaVerifyPayload {
  email: string;
  code: string;
}

export interface MfaVerifyResponse {
  accessToken?: string;
  access_token?: string;
  token?: string;
  user?: Record<string, unknown>;
  data?: Record<string, unknown>;
}

/**
 * Verifies an email MFA code against `MFA_VERIFY_ENDPOINT` via Axios + React Query.
 */
export function useMfaVerifyMutation(
  options?: Omit<
    UpdateMutationOptions<MfaVerifyResponse, MfaVerifyPayload>,
    "method"
  >
) {
  return useUpdateMutation<MfaVerifyResponse, MfaVerifyPayload>(
    MFA_VERIFY_ENDPOINT,
    {
      method: "POST",
      ...options,
    }
  );
}
