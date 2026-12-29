"use client";

import { LOGIN_ENDPOINT } from "@/constants/endpoints";
import {
  useUpdateMutation,
  type UpdateMutationOptions,
} from "../useUpdateMutation";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  mfaRequired?: boolean;
  message?: string;
  email?: string;
  accessToken?: string;
  access_token?: string;
  token?: string;
  user?: Record<string, unknown>;
  data?: Record<string, unknown>;
}

/**
 * Sends operator email/password login requests to `LOGIN_ENDPOINT` via Axios + React Query.
 */
export function useLoginMutation(
  options?: Omit<
    UpdateMutationOptions<LoginResponse, LoginPayload>,
    "method"
  >
) {
  return useUpdateMutation<LoginResponse, LoginPayload>(LOGIN_ENDPOINT, {
    method: "POST",
    ...options,
  });
}
