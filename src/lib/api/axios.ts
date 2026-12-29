import axios from "axios";
import { getSession } from "next-auth/react";
import { LOGIN_ENDPOINT, MFA_VERIFY_ENDPOINT } from "@/constants/endpoints";
import { appConfig } from "@/environment/appConfig";

export const apiClient = axios.create({
  baseURL: appConfig.baseUrl.replace(/\/+$/, ""),
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

let cachedAccessToken: string | null = null;

/**
 * Updates the in-memory Bearer token attached to authenticated client requests.
 */
export function setApiAccessToken(token: string | null | undefined): void {
  cachedAccessToken = token ?? null;
}

const PUBLIC_AUTH_PATHS = new Set<string>([
  LOGIN_ENDPOINT,
  MFA_VERIFY_ENDPOINT,
]);

apiClient.interceptors.request.use(async (config) => {
  const url = config.url ?? "";
  if (PUBLIC_AUTH_PATHS.has(url)) {
    return config;
  }

  if (typeof window !== "undefined" && !config.headers.Authorization) {
    let token = cachedAccessToken;
    if (!token) {
      const session = await getSession().catch(() => null);
      token = session?.accessToken ?? null;
      cachedAccessToken = token;
    }
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});
