import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import type { Provider } from "next-auth/providers";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

import { getDb } from "@/lib/prisma";
import { credentialsSchema } from "@/lib/validators";

const providers: Provider[] = [
  Credentials({
    name: "Email and password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    authorize: async (rawCredentials) => {
      const credentials = credentialsSchema.safeParse(rawCredentials);

      if (!credentials.success) {
        return null;
      }

      const db = getDb();
      const user = await db.user.findUnique({
        where: { email: credentials.data.email },
      });

      if (!user?.passwordHash) {
        return null;
      }

      const isValid = await bcrypt.compare(
        credentials.data.password,
        user.passwordHash,
      );

      if (!isValid) {
        return null;
      }

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: user.role,
        image: user.image,
      } as Record<string, unknown>;
    },
  }),
];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.unshift(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(getDb()),
  secret:
    process.env.AUTH_SECRET ??
    process.env.NEXTAUTH_SECRET ??
    "gegee-demo-auth-secret-change-me",
  session: {
    strategy: "jwt",
  },
  trustHost: true,
  pages: {
    signIn: "/account",
  },
  providers,
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.role = (user as { role?: string }).role ?? "CUSTOMER";
        token.phone = (user as { phone?: string | null }).phone ?? null;
      }

      return token;
    },
    session: async ({ session, token }) => {
      if (session.user) {
        (session.user as { id?: string }).id = token.sub;
        (session.user as { role?: string }).role =
          (token.role as string | undefined) ?? "CUSTOMER";
        (session.user as { phone?: string | null }).phone =
          (token.phone as string | null | undefined) ?? null;
      }

      return session;
    },
  },
});
