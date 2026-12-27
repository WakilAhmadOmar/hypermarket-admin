"use client";

import {
  useQuery,
  type QueryKey,
  type UseQueryOptions,
} from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { apiClient } from "@/lib/api/axios";

export type FetchQueryOptions<TData> = Omit<
  UseQueryOptions<TData, AxiosError>,
  "queryKey" | "queryFn"
> & {
  params?: Record<string, string | number | boolean | undefined>;
};

/**
 * Fetches data from a backend endpoint using Axios (`apiClient`) and React Query.
 */
export function useFetchQuery<TData = unknown>(
  queryKey: QueryKey,
  endpoint: string,
  options?: FetchQueryOptions<TData>
) {
  const { params, ...queryOptions } = options ?? {};

  return useQuery<TData, AxiosError>({
    queryKey,
    queryFn: async () => {
      const response = await apiClient.get<TData>(endpoint, { params });
      return response.data;
    },
    ...queryOptions,
  });
}
