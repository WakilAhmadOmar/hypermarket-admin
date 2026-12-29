"use client";

import {
  useMutation,
  useQueryClient,
  type QueryKey,
  type UseMutationOptions,
} from "@tanstack/react-query";
import type { AxiosError, Method } from "axios";
import { apiClient } from "@/lib/api/axios";

export type UpdateMutationMethod = Extract<
  Method,
  "POST" | "PUT" | "PATCH" | "DELETE"
>;

export type UpdateMutationOptions<TData, TVariables> = Omit<
  UseMutationOptions<TData, AxiosError, TVariables>,
  "mutationFn"
> & {
  method?: UpdateMutationMethod;
  invalidateKeys?: QueryKey[];
};

/**
 * Sends a create/update/delete mutation via Axios (`apiClient`) and invalidates
 * matching React Query keys on success.
 */
export function useUpdateMutation<TData = unknown, TVariables = unknown>(
  endpoint: string | ((variables: TVariables) => string),
  options?: UpdateMutationOptions<TData, TVariables>
) {
  const queryClient = useQueryClient();
  const {
    method = "PATCH",
    invalidateKeys,
    onSuccess,
    ...mutationOptions
  } = options ?? {};

  return useMutation<TData, AxiosError, TVariables>({
    mutationFn: async (variables) => {
      const url =
        typeof endpoint === "function" ? endpoint(variables) : endpoint;
      const response = await apiClient.request<TData>({
        url,
        method,
        data: method === "DELETE" ? undefined : variables,
      });
      return response.data;
    },
    onSuccess: async (data, variables, onMutateResult, context) => {
      if (invalidateKeys && invalidateKeys.length > 0) {
        await Promise.all(
          invalidateKeys.map((key) =>
            queryClient.invalidateQueries({ queryKey: key })
          )
        );
      }
      await onSuccess?.(data, variables, onMutateResult, context);
    },
    ...mutationOptions,
  });
}
