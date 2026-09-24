import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import CredentialProvider from "next-auth/providers/credentials";
import prisma from "./lib/prisma";
import { LoginValidationSchema } from "./lib/validations/auth";
import bcrypt from "bcryptjs";


export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    GitHub({
      authorization: { params: { prompt: "select_account" } },
    }),
    Google({
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
    CredentialProvider({
      credentials: {
        email: {label: "email", type: "text"},
        password: {label: "password", type: "password"},
      },
      authorize: async (credentials, req ) => {
        const validatedCredentials = LoginValidationSchema.safeParse(credentials);
        
        if(!validatedCredentials.success) return null; 

        const {email, password} = validatedCredentials.data;
        const dbUser = await prisma.uzytkownik.findUnique({
          where: { Email: email}
        });

        if (!dbUser || !dbUser.Haslo) return null;

        const isMatched = await bcrypt.compare(password, dbUser.Haslo);
        if (!isMatched) return null;

        return {
          id: dbUser.UzytkownikId,
          email: dbUser.Email,
          name: dbUser.Imie,
          image: dbUser.Avatar,
          rola: dbUser.Rola
        }
      }
    })
  ],
  session: { strategy: "jwt" },
  pages: {signIn: "/login"},
  callbacks: {
    async signIn({user,account,profile}){

      if(account?.provider === "credentials") return true;

      if(account?.provider === "google" || account?.provider === "github"){
        if(!user.email) return false;

        const newUser = await prisma.uzytkownik.upsert({
          where: {
            Email: user.email
          },
          update: {},
          create: {
            Email: user.email,
            Imie: user.name,
            Avatar: user.image,
            Rola: "USER",
          },
        });

        user.id = newUser.UzytkownikId;
        user.rola = newUser.Rola;
        return true;
      }
      return false;
    },
    async jwt({ token, user }) {

      if (user) {
        token.id = user.id;
        token.rola = user.rola;
      }
      return token;
    },
    async session({ session, token }) {

      if (token.id) {
        session.user.id = token.id;
      }
      if (token.rola){
        session.user.rola = token.rola;
      }
      return session;
    },
},
});