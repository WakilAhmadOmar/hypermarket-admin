import React, { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { sanitizeCallbackUrl } from "@/lib/auth/callback-url";
import { LoginForm } from "./LoginForm";

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}) {
  await io();
  const params = await searchParams;
  const session = await auth();
  if (session?.user) {
    redirect("/");
  }

  const callbackUrl = sanitizeCallbackUrl(params.callbackUrl);

  return <LoginForm callbackUrl={callbackUrl} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}) {
  return (
    <Suspense fallback={null}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
