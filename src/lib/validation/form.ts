import { z } from "zod";
import { formSchema as tableSchema } from "@/db/schema/form";

export const EGG_TYPES = ["Conventional", "Cage Free", "Free Range", "Organic", "Pasture Raised"] as const;
export const EGG_SIZES = ["Medium", "Large", "XLarge", "Jumbo"] as const;
export const EGG_GRADES = ["AA", "A", "B"] as const;

// Each pack determines the unit the quantity is measured in.
export const PACKS = [
    { value: "12 Count Carton", unit: "Cartons" },
    { value: "18 Count Carton", unit: "Cartons" },
    { value: "24 Count Tray", unit: "Trays" },
    { value: "30 Dozen Case", unit: "Cases" },
    { value: "Liquid 30 lbs", unit: "Cases" },
] as const;

export const EGG_PACKS = PACKS.map((p) => p.value) as [string, ...string[]];
export const UNITS = ["Cartons", "Trays", "Cases"] as const;

export const unitForPack = (pack: string) => PACKS.find((p) => p.value === pack)?.unit;

const optionalText = z.string().trim().max(255).nullish();
const optionalDate = z
    .union([z.literal(""), z.iso.date()])
    .nullish();

export const submitSchema = tableSchema
    .omit({ id: true, createdAt: true })
    .extend({
        farmName: z.string().trim().min(1, "Required").max(255),
        firstName: z.string().trim().min(1, "Required").max(255),
        lastName: z.string().trim().min(1, "Required").max(255),
        email: z.union([z.literal(""), z.email("Invalid email")]).nullish(),
        phoneNumber: z
            .string()
            .trim()
            .refine((v) => v === "" || v.replace(/\D/g, "").length === 10, "Enter a 10-digit phone number")
            .nullish(),
        addressLine1: z.string().trim().min(1, "Required").max(255),
        addressLine2: optionalText,
        city: z.string().trim().min(1, "Required").max(255),
        state: z.string().trim().length(2, "Use 2-letter state code"),
        postalCode: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Invalid ZIP code"),
        eggType: z.enum(EGG_TYPES, "Required"),
        eggSize: z.enum(EGG_SIZES, "Required"),
        eggGrade: z.enum(EGG_GRADES, "Required"),
        eggPack: z.enum(EGG_PACKS, "Required"),
        quantity: z.number("Required").int("Whole numbers only").positive("Must be greater than 0"),
        quantityUnit: z.enum(UNITS, "Required"),
        pricePerDozen: z
            .string()
            .trim()
            .regex(/^(\d+(\.\d{1,2})?)?$/, "Invalid price")
            .nullish(),
        startDate: optionalDate,
        endDate: optionalDate,
        notes: z.string().trim().nullish(),
    })
    .refine((v) => unitForPack(v.eggPack) === v.quantityUnit, {
        path: ["quantityUnit"],
        message: "Unit must match the selected pack",
    })
    .refine((v) => !v.startDate || !v.endDate || v.endDate >= v.startDate, {
        path: ["endDate"],
        message: "End date must be on or after start date",
    });

export type SubmitValues = z.infer<typeof submitSchema>;
