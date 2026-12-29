import type { DefaultSession } from "next-auth";
import type { JWT as DefaultJWT } from "next-auth/jwt";

export type AdminActor = "ADM-01" | "ADM-02";

declare module "next-auth" {
  interface User {
    id: string;
    actor: AdminActor;
    role: string;
    accessToken?: string;
  }

  interface Session {
    accessToken?: string;
    user: {
      id: string;
      actor: AdminActor;
      role: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id?: string;
    actor?: AdminActor;
    role?: string;
    accessToken?: string;
  }
}
