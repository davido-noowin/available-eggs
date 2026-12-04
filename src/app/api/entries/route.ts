import { withLogging } from "@/lib/withLogging";
import { desc } from "drizzle-orm";
import db from "@/db";
import { form } from "@/db/schema";

export const GET = withLogging(async () => {
    try {
        const rows = await db.select().from(form).orderBy(desc(form.createdAt));
        return Response.json(rows);
    } catch (e) {
        console.error("Failed to fetch entries:", e);
        return Response.json({ error: "Failed to fetch entries" }, { status: 500 });
    }
});
