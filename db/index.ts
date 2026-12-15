import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema.js";
import { createClient } from "@libsql/client";
import { readFile } from "node:fs/promises";
import path from "node:path";

const databaseUrl = process.env.TURSO_DATABASE_URL || "file:data.db";
const client = createClient({
  url: databaseUrl,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

if (process.env.VERCEL && !process.env.DATABASE_URL) {
  const migrationPath = path.resolve(
    process.cwd(),
    "drizzle",
    "0000_unique_lady_ursula.sql",
  );
  const migration = await readFile(migrationPath, "utf8");
  await client.executeMultiple(migration);
}

export const db = drizzle(client, { schema });