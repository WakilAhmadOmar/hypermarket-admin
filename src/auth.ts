import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import {
  AuthBackendError,
  InvalidMfaCodeError,
  MfaRequiredError,
} from "@/lib/auth/errors";
import {
  authenticateOperator,
  verifyOperatorMfa,
} from "@/lib/auth/operators";
import type { AdminActor } from "@/types/next-auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        code: { label: "Verification Code", type: "text" },
      },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string" ? credentials.email.trim() : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";
        const code =
          typeof credentials?.code === "string" ? credentials.code.trim() : "";

        if (!EMAIL_REGEX.test(email)) {
          return null;
        }

        if (code.length > 0) {
          const mfaResult = await verifyOperatorMfa(email, code);
          if (mfaResult.status === "authenticated") {
            return mfaResult.operator;
          }
          if (mfaResult.status === "error") {
            throw new AuthBackendError();
          }
          throw new InvalidMfaCodeError();
        }

        if (password.length < 6) {
          return null;
        }

        const authResult = await authenticateOperator(email, password);
        if (authResult.status === "authenticated") {
          return authResult.operator;
        }
        if (authResult.status === "mfaRequired") {
          throw new MfaRequiredError(authResult.email, authResult.message);
        }
        if (authResult.status === "error") {
          throw new AuthBackendError();
        }
        return null;
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.actor = user.actor;
        token.role = user.role;
        token.name = user.name;
        token.email = user.email;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    session({ session, token }) {
      session.accessToken =
        typeof token.accessToken === "string" ? token.accessToken : undefined;
      if (session.user) {
        session.user.id = typeof token.id === "string" ? token.id : "";
        session.user.actor = (token.actor as AdminActor) ?? "ADM-01";
        session.user.role = typeof token.role === "string" ? token.role : "Admin";
      }
      return session;
    },
    authorized({ auth: session }) {
      return Boolean(session?.user);
    },
  },
});
