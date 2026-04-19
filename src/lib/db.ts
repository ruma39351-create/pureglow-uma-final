import { neon } from "@neondatabase/serverless";
import type { NeonQueryFunction } from "@neondatabase/serverless";

let sql: NeonQueryFunction;

try {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is missing");
  }
  sql = neon(databaseUrl);
} catch (error) {
  console.error("Failed to initialize database connection:", error);
  throw error;
}

export default sql;
