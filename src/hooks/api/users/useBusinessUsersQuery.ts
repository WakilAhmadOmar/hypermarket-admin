"use client";

import { useMemo } from "react";
import { USERS_BUSINESS_ENDPOINT } from "@/constants/endpoints";
import { useFetchQuery, type FetchQueryOptions } from "../useFetchQuery";
import {
  BUSINESS_USERS_QUERY_KEY,
  type BusinessUserRecord,
} from "./types";

function extractBusinessUsers(raw: unknown): BusinessUserRecord[] {
  if (Array.isArray(raw)) {
    return raw as BusinessUserRecord[];
  }
  if (!raw || typeof raw !== "object") {
    return [];
  }
  const obj = raw as Record<string, unknown>;
  for (const key of ["data", "users", "items", "results"]) {
    const candidate = obj[key];
    if (Array.isArray(candidate)) {
      return candidate as BusinessUserRecord[];
    }
    if (candidate && typeof candidate === "object") {
      const nested = candidate as Record<string, unknown>;
      for (const nestedKey of ["users", "items", "data"]) {
        if (Array.isArray(nested[nestedKey])) {
          return nested[nestedKey] as BusinessUserRecord[];
        }
      }
    }
  }
  return [];
}

/**
 * Fetches business user accounts from `USERS_BUSINESS_ENDPOINT` via Axios + React Query.
 */
export function useBusinessUsersQuery(options?: FetchQueryOptions<unknown>) {
  const query = useFetchQuery<unknown>(
    BUSINESS_USERS_QUERY_KEY,
    USERS_BUSINESS_ENDPOINT,
    options
  );

  const users = useMemo(() => extractBusinessUsers(query.data), [query.data]);

  return {
    ...query,
    users,
  };
}
