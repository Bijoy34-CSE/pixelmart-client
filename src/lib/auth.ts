import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { client, db } from "./mongodb";
import { APIError } from "better-auth/api";
import { ObjectId } from "mongodb";
export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      prompt: "select_account", // let people pick an account instead of auto-reusing the last one
    },
  },
  user: {
    additionalFields: {
      // input: false means the client can never send these,
      // so nobody can register or update themselves into admin/seller
      role: { type: "string", required: false, defaultValue: "buyer", input: false },
      status: { type: "string", required: false, defaultValue: "active", input: false },
      phone: { type: "string", required: false },
      bio: { type: "string", required: false },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh the expiry once a day while active
  },
  databaseHooks: {
    session: {
      create: {
        // runs before every login, email or google, so blocked users can't get a session
        before: async (session) => {
          const userId = ObjectId.isValid(session.userId)
            ? new ObjectId(session.userId)
            : session.userId;
          const user = await db.collection("user").findOne({ _id: userId as ObjectId });

          if (user?.status === "blocked") {
            throw new APIError("FORBIDDEN", {
              message: "Your account has been blocked. Please contact support.",
            });
          }
          return { data: session };
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: user.role,
        }),
      },
    }),
    nextCookies(), // must stay last so server actions can set cookies
  ],
});