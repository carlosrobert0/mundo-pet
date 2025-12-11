import { prisma } from "@/lib/prisma";
import { compare } from "bcryptjs";
import NextAuth, { getServerSession, type NextAuthOptions} from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: {},
        password: {}
      },
      async authorize(credentials) {
        const userByEmail = await prisma.user.findUnique({
          where: {
            email: credentials?.email,
          },
        });

        if (!userByEmail) return null;

        const passwodCorrect = await compare(
          credentials?.password || "",
          userByEmail.password
        );

        if (!passwodCorrect) return null;

        return userByEmail;
      }
    })
  ],
  callbacks: {
    async session({ session, token }) {
      return {
        ...session,
        user: {
          id: token.id,
          name: token.name,
          email: token.email,
        },
      };
    },

    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
      }
      return token;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export const getServerAuthSession = () => getServerSession(authOptions);
