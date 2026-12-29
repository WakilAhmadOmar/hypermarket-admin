"use client";

import React, { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setApiAccessToken } from "@/lib/api/axios";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

/**
 * Syncs the NextAuth server session's access token into the Axios client.
 */
export function ApiTokenSync({ accessToken }: { accessToken?: string }) {
  useEffect(() => {
    setApiAccessToken(accessToken ?? null);
    return () => setApiAccessToken(null);
  }, [accessToken]);

  return null;
}
