import { DefaultSession } from "next-auth";
import { JWT } from "next-auth/jwt";
import { Rola } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      rola: Rola;
    } & DefaultSession["user"];
  }

  interface User {
    rola?: Rola;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    rola?: Rola;
  }
}