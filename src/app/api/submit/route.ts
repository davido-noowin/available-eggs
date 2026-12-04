import { withLogging } from "@/lib/withLogging";
import { z } from "zod";
import db from "@/db";
import { form } from "@/db/schema";
import { submitSchema } from "@/lib/validation/form";

const json = (body: unknown, status: number) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
    });

// Empty optional strings become null so the database stores NULL, not "".
const orNull = (v?: string | null) => (v && v.trim() !== "" ? v.trim() : null);

export const POST = withLogging(async (req: Request) => {
    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return json({ error: "Invalid JSON" }, 400);
    }

    const parsed = submitSchema.safeParse(body);
    if (!parsed.success) {
        return json({ errors: z.flattenError(parsed.error).fieldErrors }, 400);
    }
    const v = parsed.data;

    try {
        const [row] = await db
            .insert(form)
            .values({
                ...v,
                email: orNull(v.email)?.toLowerCase() ?? null,
                phoneNumber: orNull(v.phoneNumber)?.replace(/\D/g, "") ?? null,
                addressLine2: orNull(v.addressLine2),
                state: v.state.toUpperCase(),
                pricePerDozen: orNull(v.pricePerDozen),
                startDate: orNull(v.startDate),
                endDate: orNull(v.endDate),
                notes: orNull(v.notes),
            })
            .returning({ id: form.id });

        return json({ id: row.id }, 201);
    } catch (e) {
        console.error("Failed to insert form:", e);
        return json({ error: "Failed to save submission" }, 500);
    }
});
