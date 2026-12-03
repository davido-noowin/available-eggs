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

export const US_STATES = [
    { code: "AL", name: "Alabama" }, { code: "AK", name: "Alaska" }, { code: "AZ", name: "Arizona" },
    { code: "AR", name: "Arkansas" }, { code: "CA", name: "California" }, { code: "CO", name: "Colorado" },
    { code: "CT", name: "Connecticut" }, { code: "DE", name: "Delaware" }, { code: "DC", name: "District of Columbia" },
    { code: "FL", name: "Florida" }, { code: "GA", name: "Georgia" }, { code: "HI", name: "Hawaii" },
    { code: "ID", name: "Idaho" }, { code: "IL", name: "Illinois" }, { code: "IN", name: "Indiana" },
    { code: "IA", name: "Iowa" }, { code: "KS", name: "Kansas" }, { code: "KY", name: "Kentucky" },
    { code: "LA", name: "Louisiana" }, { code: "ME", name: "Maine" }, { code: "MD", name: "Maryland" },
    { code: "MA", name: "Massachusetts" }, { code: "MI", name: "Michigan" }, { code: "MN", name: "Minnesota" },
    { code: "MS", name: "Mississippi" }, { code: "MO", name: "Missouri" }, { code: "MT", name: "Montana" },
    { code: "NE", name: "Nebraska" }, { code: "NV", name: "Nevada" }, { code: "NH", name: "New Hampshire" },
    { code: "NJ", name: "New Jersey" }, { code: "NM", name: "New Mexico" }, { code: "NY", name: "New York" },
    { code: "NC", name: "North Carolina" }, { code: "ND", name: "North Dakota" }, { code: "OH", name: "Ohio" },
    { code: "OK", name: "Oklahoma" }, { code: "OR", name: "Oregon" }, { code: "PA", name: "Pennsylvania" },
    { code: "RI", name: "Rhode Island" }, { code: "SC", name: "South Carolina" }, { code: "SD", name: "South Dakota" },
    { code: "TN", name: "Tennessee" }, { code: "TX", name: "Texas" }, { code: "UT", name: "Utah" },
    { code: "VT", name: "Vermont" }, { code: "VA", name: "Virginia" }, { code: "WA", name: "Washington" },
    { code: "WV", name: "West Virginia" }, { code: "WI", name: "Wisconsin" }, { code: "WY", name: "Wyoming" },
] as const;

export const STATE_CODES = US_STATES.map((s) => s.code) as [string, ...string[]];

const optionalText =z.string().trim().max(255).nullish();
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
        state: z.enum(STATE_CODES, "Select a state from the list"),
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
