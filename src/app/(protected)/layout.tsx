import React, { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminShell } from "@/components/layout/AdminShell";
import { ApiTokenSync } from "@/components/providers/QueryProvider";

async function AuthGuard({ children }: { children: React.ReactNode }) {
  await io();
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  const sessionUser = {
    id: session.user.id,
    name: session.user.name ?? null,
    email: session.user.email ?? null,
    role: session.user.role,
    actor: session.user.actor,
  };
  return (
    <>
      <ApiTokenSync accessToken={session.accessToken} />
      <AdminShell sessionUser={sessionUser}>{children}</AdminShell>
    </>
  );
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <AuthGuard>{children}</AuthGuard>
    </Suspense>
  );
}
