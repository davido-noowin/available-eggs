import {
    integer,
    pgTable,
    uuid,
    varchar,
    timestamp,
    text,
    date,
    decimal,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const form = pgTable("form", {
    id: uuid("id").primaryKey().defaultRandom().notNull(),
    farmName: varchar("farm_name", { length: 255 }).notNull(),
    firstName: varchar("first_name", { length: 255 }).notNull(),
    lastName: varchar("last_name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }),
    phoneNumber: varchar("phone_number", { length: 255 }),
    addressLine1: varchar("address_line_1", { length: 255 }).notNull(),
    addressLine2: varchar("address_line_2", { length: 255 }),
    city: varchar("city", { length: 255 }).notNull(),
    state: varchar("state", { length: 255 }).notNull(),
    postalCode: varchar("postal_code", { length: 255 }).notNull(),
    eggType: varchar("egg_type", { length: 255 }).notNull(),
    eggSize: varchar("egg_size", { length: 255 }).notNull(),
    eggGrade: varchar("egg_grade", { length: 255 }).notNull(),
    eggPack: varchar("egg_pack", { length: 255 }).notNull(),
    quantity: integer("quantity").notNull(),
    quantityUnit: varchar("quantity_unit", { length: 255 }).notNull(),
    pricePerDozen: decimal("price_per_dozen", { precision: 10, scale: 2 }),
    startDate: date("start_date"),
    endDate: date("end_date"),
    notes: text("notes"),
    createdAt: timestamp("created_at", {mode: "string"}).defaultNow().notNull(),
});

export const formSchema = createInsertSchema(form);
export type FormSchema = z.infer<typeof formSchema>;