import { withLogging } from "@/lib/withLogging";
import { desc, getTableColumns } from "drizzle-orm";
import db from "@/db";
import { form } from "@/db/schema";

// Quote values, and neutralize spreadsheet formulas (=, @, etc.) while leaving phone-like values intact.
function cell(value: unknown): string {
    if (value === null || value === undefined) return "";
    let s = String(value);
    if (/^[=+\-@\t\r]/.test(s) && !/^[+-]?[\d\s().-]+$/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
}

export const GET = withLogging(async () => {
    try {
        const rows = await db.select().from(form).orderBy(desc(form.createdAt));
        const keys = Object.keys(getTableColumns(form)) as (keyof typeof form.$inferSelect)[];

        const lines = [
            keys.map(cell).join(","),
            ...rows.map((row) => keys.map((k) => cell(row[k])).join(",")),
        ];
        const csv = "\uFEFF" + lines.join("\r\n") + "\r\n";

        const date = new Date().toISOString().slice(0, 10);
        return new Response(csv, {
            status: 200,
            headers: {
                "Content-Type": "text/csv; charset=utf-8",
                "Content-Disposition": `attachment; filename="eggs-${date}.csv"`,
            },
        });
    } catch (e) {
        console.error("Failed to export entries:", e);
        return Response.json({ error: "Failed to export entries" }, { status: 500 });
    }
});
