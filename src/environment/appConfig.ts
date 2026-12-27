export const appConfig = {
  baseUrl:
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    "https://afghan-hyperme-api.go.altare.global/api/v1",
  api: {
    login: "/auth",
    mfaVerify: "/auth/mfa/verify",
  },
} as const;

export type AppConfig = typeof appConfig;
