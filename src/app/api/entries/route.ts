import { desc } from "drizzle-orm";
import db from "@/db";
import { form } from "@/db/schema";

export async function GET() {
    try {
        const rows = await db.select().from(form).orderBy(desc(form.createdAt));
        return Response.json(rows);
    } catch (e) {
        console.error("Failed to fetch entries:", e);
        return Response.json({ error: "Failed to fetch entries" }, { status: 500 });
    }
}
