import "server-only";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

const isLocal = url.includes("localhost") || url.includes("127.0.0.1");

// prepare: false is required for Supabase's Transaction Pooler (port 6543).
const client = postgres(url, {
  prepare: false,
  ssl: isLocal ? false : "require",
});

export const db = drizzle(client, { schema });
export { schema };
