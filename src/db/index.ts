import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import env from "@/lib/env";

const pool = new Pool({
    connectionString: env.DATABASE_URL,
});

// Query logging is a development aid only: in production it would print every
// bound parameter, including submitters' emails and phone numbers.
const db = drizzle(pool, { logger: process.env.NODE_ENV !== "production" });

export default db;