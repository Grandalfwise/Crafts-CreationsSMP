import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db } from "./db/index";
import * as schema from "./db/schema";

const port = process.env.PORT || 3000;

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite", // "pg" | "mysql" | "sqlite"
    schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
  // Add your plain HTML frontend origin(s) here
  trustedOrigins: [`http://localhost:${port}`, `http://127.0.0.1:${port}`],
});