import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { username } from "better-auth/plugins";
import { db } from "./db/index.js";
import * as schema from "./db/schema.js";
import { APIError } from "better-auth/api";

const port = process.env.PORT || 3000;
const trustedOrigins = [
  `http://localhost:${port}`,
  `http://127.0.0.1:${port}`,
  ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
  ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
    : []),
];

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite", // "pg" | "mysql" | "sqlite"
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },
  plugins: [username()],
  user: {
    additionalFields: {
      approved: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
      },
    },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          // Look up the user trying to create a session (sign in)
          const existingUser = await db.query.user.findFirst({
            where: (u, { eq }) => eq(u.id, session.userId),
          });

          if (!existingUser || !existingUser.approved) {
            throw new APIError("FORBIDDEN", {
              message: "Your account is awaiting approval from an existing member.",
            });
          }
        },
      },
    },
  },
  // Add your plain HTML frontend origin(s) here
  trustedOrigins,
});