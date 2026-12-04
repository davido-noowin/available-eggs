import { z } from "zod";
import { formSchema as tableSchema } from "@/db/schema/form";

// `value` is what we validate and store: the identifier from the spec.
// `label` is only ever shown to a person, so the UI stays readable.
export type Option = { readonly value: string; readonly label: string };

export const EGG_TYPES = [
    { value: "Conventional", label: "Conventional" },
    { value: "CageFree", label: "Cage Free" },
    { value: "FreeRange", label: "Free Range" },
    { value: "Organic", label: "Organic" },
    { value: "PastureRaised", label: "Pasture Raised" },
] as const satisfies readonly Option[];

export const EGG_SIZES = [
    { value: "Medium", label: "Medium" },
    { value: "Large", label: "Large" },
    { value: "XLarge", label: "XLarge" },
    { value: "Jumbo", label: "Jumbo" },
] as const satisfies readonly Option[];

export const EGG_GRADES = [
    { value: "AA", label: "AA" },
    { value: "A", label: "A" },
    { value: "B", label: "B" },
] as const satisfies readonly Option[];

// Each pack determines the unit the quantity is measured in.
export const PACKS = [
    { value: "12ct_carton", label: "12 Count Carton", unit: "Cartons" },
    { value: "18ct_carton", label: "18 Count Carton", unit: "Cartons" },
    { value: "24ct_tray", label: "24 Count Tray", unit: "Trays" },
    { value: "30dozen_case", label: "30 Dozen Case", unit: "Cases" },
    { value: "Liquid_30lb", label: "Liquid 30 lbs", unit: "Cases" },
] as const satisfies readonly (Option & { unit: string })[];

const values = (opts: readonly Option[]) => opts.map((o) => o.value) as [string, ...string[]];

export const EGG_TYPE_VALUES = values(EGG_TYPES);
export const EGG_SIZE_VALUES = values(EGG_SIZES);
export const EGG_GRADE_VALUES = values(EGG_GRADES);
export const EGG_PACK_VALUES = values(PACKS);
export const UNITS = ["Cartons", "Trays", "Cases"] as const;

export const unitForPack = (pack: string) => PACKS.find((p) => p.value === pack)?.unit;

// Falls back to the stored value so rows written before a token change still read sensibly.
export const labelFor = (opts: readonly Option[], value: string | null | undefined) =>
    (value && opts.find((o) => o.value === value)?.label) || value || "";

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

const TOO_LONG = "Keep this under 255 characters";

// `z.string(msg)` sets the message for a missing or non-string value, so a blank
// submit reads "Enter a city" instead of Zod's "expected string, received undefined".
const requiredText = (msg: string) => z.string(msg).trim().min(1, msg).max(255, TOO_LONG);

const optionalText = z.string(TOO_LONG).trim().max(255, TOO_LONG).nullish();
const optionalDate = z
    .union([z.literal(""), z.iso.date("Enter a valid date")], "Enter a valid date")
    .nullish();

// The form posts a number, but a hand-rolled request may send "42". Accept both,
// and let anything genuinely non-numeric fall through to the friendly message.
const numericish = (v: unknown) =>
    typeof v === "string" && v.trim() !== "" ? Number(v) : v;

export const submitSchema = tableSchema
    .omit({ id: true, createdAt: true })
    .extend({
        farmName: requiredText("Enter the farm name"),
        firstName: requiredText("Enter a first name"),
        lastName: requiredText("Enter a last name"),
        email: z.union([z.literal(""), z.email("Enter a valid email address")], "Enter a valid email address").nullish(),
        phoneNumber: z
            .string("Enter a 10-digit phone number")
            .trim()
            .refine((v) => v === "" || v.replace(/\D/g, "").length === 10, "Enter a 10-digit phone number")
            .nullish(),
        addressLine1: requiredText("Enter a street address"),
        addressLine2: optionalText,
        city: requiredText("Enter a city"),
        state: z.enum(STATE_CODES, "Select a state from the list"),
        postalCode: z
            .string("Enter a 5-digit ZIP code")
            .trim()
            .regex(/^\d{5}(-\d{4})?$/, "Enter a 5-digit ZIP code"),
        eggType: z.enum(EGG_TYPE_VALUES, "Select a type"),
        eggSize: z.enum(EGG_SIZE_VALUES, "Select a size"),
        eggGrade: z.enum(EGG_GRADE_VALUES, "Select a grade"),
        eggPack: z.enum(EGG_PACK_VALUES, "Select a pack"),
        quantity: z.preprocess(
            numericish,
            z
                .number("Enter a quantity as a number")
                .int("Whole numbers only")
                .positive("Must be greater than 0"),
        ),
        quantityUnit: z.enum(UNITS, "Select a unit"),
        pricePerDozen: z
            .preprocess(
                (v) => (typeof v === "number" ? String(v) : v),
                z
                    .string("Enter a price as a number, like 4.50")
                    .trim()
                    .regex(/^(\d+(\.\d{1,2})?)?$/, "Enter a price as a number, like 4.50"),
            )
            .nullish(),
        startDate: optionalDate,
        endDate: optionalDate,
        notes: z.string("Notes must be text").trim().nullish(),
    })
    .refine((v) => unitForPack(v.eggPack) === v.quantityUnit, {
        path: ["quantityUnit"],
        message: "Unit must match the selected pack",
    })
    .refine((v) => !v.startDate || !v.endDate || v.endDate >= v.startDate, {
        path: ["endDate"],
        message: "End date must be on or after start date",
    });

// The schema coerces numeric strings, so its input and output types differ:
// SubmitInput is what the form fields hold, SubmitValues is what validation yields.
export type SubmitInput = z.input<typeof submitSchema>;
export type SubmitValues = z.infer<typeof submitSchema>;
