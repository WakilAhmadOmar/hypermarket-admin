"use client";

import { USERS_BUSINESS_UPDATE_ENDPOINT } from "@/constants/endpoints";
import {
  useUpdateMutation,
  type UpdateMutationOptions,
} from "../useUpdateMutation";
import {
  BUSINESS_USERS_QUERY_KEY,
  type BusinessUserRecord,
  type UpdateBusinessUserPayload,
} from "./types";

/**
 * Updates a business user account via `/users/business-update` and invalidates
 * the business users list query on success.
 */
export function useUpdateBusinessUserMutation(
  options?: UpdateMutationOptions<BusinessUserRecord, UpdateBusinessUserPayload>
) {
  return useUpdateMutation<BusinessUserRecord, UpdateBusinessUserPayload>(
    USERS_BUSINESS_UPDATE_ENDPOINT,
    {
      method: "PATCH",
      invalidateKeys: [BUSINESS_USERS_QUERY_KEY],
      ...options,
    }
  );
}
