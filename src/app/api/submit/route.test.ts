import { beforeEach, describe, expect, it, vi } from "vitest";

const { returning, values, insert } = vi.hoisted(() => {
    const returning = vi.fn();
    const values = vi.fn(() => ({ returning }));
    const insert = vi.fn(() => ({ values }));
    return { returning, values, insert };
});

// Mock the database so tests never touch a real one (or load env vars).
vi.mock("@/db", () => ({ default: { insert } }));

import { POST } from "./route";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const validBody = {
    farmName: "Sunny Farm",
    firstName: "Jane",
    lastName: "Doe",
    email: "Jane@Example.com",
    phoneNumber: "(949) 555-1234",
    addressLine1: "400 Spectrum Center",
    addressLine2: "",
    city: "Irvine",
    state: "CA",
    postalCode: "92618",
    eggType: "Organic",
    eggSize: "Large",
    eggGrade: "AA",
    eggPack: "12ct_carton",
    quantity: 10,
    quantityUnit: "Cartons",
    pricePerDozen: "4.50",
    startDate: "",
    endDate: "",
    notes: "",
};

const post = (body: unknown) =>
    POST(
        new Request("http://localhost/api/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: typeof body === "string" ? body : JSON.stringify(body),
        }),
    );

beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    returning.mockResolvedValue([{ id: "3f2b8c1e-9d4a-4e6b-8a57-1c2d3e4f5a6b" }]);
});

describe("POST /api/submit", () => {
    it("returns 201 and { id: <uuid> } for a valid submission", async () => {
        const res = await post(validBody);
        expect(res.status).toBe(201);
        const json = await res.json();
        expect(json.id).toMatch(UUID);
        expect(insert).toHaveBeenCalledTimes(1);
    });

    it("normalizes values before saving", async () => {
        await post(validBody);
        expect(values).toHaveBeenCalledWith(
            expect.objectContaining({
                email: "jane@example.com",
                phoneNumber: "9495551234",
                state: "CA",
                addressLine2: null,
                startDate: null,
                endDate: null,
                notes: null,
                pricePerDozen: "4.50",
            }),
        );
    });

    it("returns 400 with field errors when required fields are missing", async () => {
        const res = await post({ ...validBody, farmName: "", city: "" });
        expect(res.status).toBe(400);
        const { errors } = await res.json();
        expect(errors.farmName).toBeDefined();
        expect(errors.city).toBeDefined();
        expect(insert).not.toHaveBeenCalled();
    });

    it("returns 400 when quantity or price are not numbers", async () => {
        const res = await post({ ...validBody, quantity: "lots", pricePerDozen: "abc" });
        expect(res.status).toBe(400);
        const { errors } = await res.json();
        expect(errors.quantity).toBeDefined();
        expect(errors.pricePerDozen).toBeDefined();
        expect(insert).not.toHaveBeenCalled();
    });

    it("accepts a numeric quantity or price sent as a string", async () => {
        const res = await post({ ...validBody, quantity: "10", pricePerDozen: 4.5 });
        expect(res.status).toBe(201);
        expect(values).toHaveBeenCalledWith(
            expect.objectContaining({ quantity: 10, pricePerDozen: "4.5" }),
        );
    });

    it("stores the spec's enum identifiers", async () => {
        await post({ ...validBody, eggType: "PastureRaised", eggPack: "30dozen_case", quantityUnit: "Cases" });
        expect(values).toHaveBeenCalledWith(
            expect.objectContaining({ eggType: "PastureRaised", eggPack: "30dozen_case" }),
        );
    });

    it("reports missing fields in plain language, with no raw Zod wording", async () => {
        const res = await post({});
        expect(res.status).toBe(400);
        const { errors } = await res.json();
        const all = Object.values(errors).flat().join(" | ");
        expect(all).not.toMatch(/expected|received|invalid input|invalid_type/i);
        expect(errors.farmName).toContain("Enter the farm name");
        expect(errors.eggType).toContain("Select a type");
        expect(errors.quantity).toContain("Enter a quantity as a number");
    });

    it("returns 400 when the end date is before the start date", async () => {
        const res = await post({ ...validBody, startDate: "2026-12-10", endDate: "2026-12-01" });
        expect(res.status).toBe(400);
        expect((await res.json()).errors.endDate).toBeDefined();
    });

    it("returns 400 for malformed JSON", async () => {
        const res = await post("{not json");
        expect(res.status).toBe(400);
        expect(insert).not.toHaveBeenCalled();
    });

    it("returns 500 when the database insert fails", async () => {
        returning.mockRejectedValue(new Error("db down"));
        const res = await post(validBody);
        expect(res.status).toBe(500);
    });
});
