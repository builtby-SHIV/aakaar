import NextAuth from "next-auth";
// import GithubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "../../../packages/database/src/drizzle"

export const authConfig = NextAuth({
    adapter: DrizzleAdapter(db),
    providers: [
        // GithubProvider({
        //     clientId: process.env.GITHUB_ID as string,
        //     clientSecret: process.env.GITHUB_SECRET as string,
        // }),
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        }),
    ],
    callbacks: {
        // When using an adapter, the callback receives 'user' instead of 'token'
        // Whatever this returns is readable by browser code. `session` also holds the secret
        // session token, so return only the fields the app needs.
        async session({ session, user }) {
            return {
                expires: session.expires,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    image: user.image,
                },
            };
        },
    },
    pages: {
        signIn: "/login",
    },
});

export const auth: typeof authConfig.auth = authConfig.auth;
export const signIn: typeof authConfig.signIn = authConfig.signIn;
export const signOut: typeof authConfig.signOut = authConfig.signOut;
export const handlers: typeof authConfig.handlers = authConfig.handlers;