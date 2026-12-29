"use client";

import { USERS_BUSINESS_ENDPOINT } from "@/constants/endpoints";
import {
  useUpdateMutation,
  type UpdateMutationOptions,
} from "../useUpdateMutation";
import {
  BUSINESS_USERS_QUERY_KEY,
  type BusinessUserRecord,
  type CreateBusinessUserPayload,
} from "./types";

/**
 * Creates a business user account via `POST /users/business` and invalidates
 * the business users list query on success.
 */
export function useCreateBusinessUserMutation(
  options?: Omit<
    UpdateMutationOptions<BusinessUserRecord, CreateBusinessUserPayload>,
    "method"
  >
) {
  return useUpdateMutation<BusinessUserRecord, CreateBusinessUserPayload>(
    USERS_BUSINESS_ENDPOINT,
    {
      method: "POST",
      invalidateKeys: [BUSINESS_USERS_QUERY_KEY],
      ...options,
    }
  );
}
