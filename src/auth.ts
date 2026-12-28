import { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { loginApi } from "./features/auth/api/login.api";
import GoogleProvider from "next-auth/providers/google";

export const authOptions: NextAuthOptions = {
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Credentials({
      credentials: {
        username: {},
        password: {},
      },
      authorize: async (credentials) => {
        /**
         * There are three possible outcomes:
         * 1) Return null
         * 2) Throw an error
         * 3) Return a user object
         */

        const response = await loginApi({
          username: credentials?.username,
          password: credentials?.password,
        });

        if (response.status === false) {
          throw new Error(response.message);
        }

        return {
          id: response.payload.user.id,
          user: response.payload.user,
          token: response.payload.token,
        };
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    jwt: ({ token, user, account, profile }) => {
      if (account?.provider === "google" && profile) {
        token.user = {
          id: profile.sub!,
          email: profile.email!,
          emailVerified: profile.email_verified!,
          firstName: profile.given_name!,
          lastName: profile.family_name!,
          username: profile.email!.split("@")[0]!,
          phone: "",
          role: "USER",
          gender: "male",
          phoneVerified: false,
        };

        token.accessToken = account.access_token!;
      }

      if (user && account?.provider === "credentials") {
        token.user = user.user;
        token.accessToken = user.token;
      }

      return token;
    },
    session: ({ session, token }) => {
      session.user = token.user;
      // ❌ DON'T DO THIS: session.accessToken = token.accessToken

      return session;
    },
  },
};
