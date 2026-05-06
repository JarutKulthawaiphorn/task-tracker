import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import prisma from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { isEmailVerificationRequired } from "@/lib/auth-policy";

const googleAuthEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

class EmailNotVerifiedError extends CredentialsSignin {
  code = "email_not_verified";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Trust whatever host serves the request. Auth.js v5 auto-trusts Vercel
  // domains via VERCEL_ENV, but refuses arbitrary hosts (e.g. localhost in
  // production mode) without this opt-in. Safe here because all our auth
  // callbacks resolve back to the same app, never to a third-party domain.
  trustHost: true,
  providers: [
    // Email + password login
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        });
        if (!user) return null;

        // Google-only accounts have no password
        if (!user.passwordHash) return null;

        const valid = await verifyPassword(
          credentials.password as string,
          user.passwordHash
        );
        if (!valid) return null;

        if (isEmailVerificationRequired() && !user.emailVerified) {
          throw new EmailNotVerifiedError();
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.avatarUrl ?? null,
        };
      },
    }),

    ...(googleAuthEnabled
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          }),
        ]
      : []),
  ],

  session: { strategy: "jwt" },

  callbacks: {
    // Upsert Google users into our User table on first sign-in
    async jwt({ token, user, account, profile }) {
      // Credentials login — user object is returned by authorize()
      if (user?.id) {
        token.id = user.id;
      }

      // Google login — create new users from Google, but preserve edited profile
      // fields for existing users.
      if (account?.provider === "google" && profile?.email) {
        const existingUser = await prisma.user.findUnique({
          where: { email: profile.email },
          select: { id: true, emailVerified: true },
        });

        if (existingUser) {
          if (!existingUser.emailVerified) {
            await prisma.user.update({
              where: { id: existingUser.id },
              data: { emailVerified: new Date() },
            });
          }

          token.id = existingUser.id;
        } else {
          const dbUser = await prisma.user.create({
            data: {
              email: profile.email,
              name: profile.name ?? "Google User",
              passwordHash: "",
              avatarUrl: (profile as { picture?: string }).picture ?? null,
              emailVerified: new Date(),
            },
            select: { id: true },
          });

          token.id = dbUser.id;
        }
      }

      // JWT sessions live in browser cookies. If another browser deleted this
      // account, reject the stale cookie the next time it tries to read a session.
      const tokenUserId = typeof token.id === "string" ? token.id : null;
      if (!tokenUserId) {
        return null;
      }

      const activeUser = await prisma.user.findUnique({
        where: { id: tokenUserId },
        select: { id: true },
      });

      if (!activeUser) {
        return null;
      }

      return token;
    },

    session({ session, token }) {
      if (token.id) session.user.id = token.id as string;
      return session;
    },
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },
});
