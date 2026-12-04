import { withLogging } from "@/lib/withLogging";
import { sql } from "drizzle-orm";
import db from "@/db";

export const GET = withLogging(async () => {
    try {
        await Promise.race([
            db.execute(sql`select 1`),
            new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Database check timed out")), 3000),
            ),
        ]);
        return Response.json({ message: "OK" });
    } catch (e) {
        console.error("Health check failed:", e);
        return Response.json({ message: "Database unavailable" }, { status: 503 });
    }
});
