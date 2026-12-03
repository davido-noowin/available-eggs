'use client'

import { useEffect, useState } from "react";
import { useForm, useWatch, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    submitSchema,
    unitForPack,
    EGG_TYPES,
    EGG_SIZES,
    EGG_GRADES,
    PACKS,
    type SubmitValues,
} from "@/lib/validation/form";

type FormValues = SubmitValues;

const emptyValues = {
    farmName: "",
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    quantityUnit: undefined,
    pricePerDozen: "",
    startDate: "",
    endDate: "",
    notes: "",
};

function Radios({ legend, options, reg, error }: {
    legend: string;
    options: readonly string[];
    reg: UseFormRegisterReturn;
    error?: string;
}) {
    return (
        <fieldset>
            <legend>{legend} <span aria-hidden>*</span></legend>
            {options.map((opt) => (
                <label key={opt}>
                    {opt}
                    <input type="radio" value={opt} {...reg} />
                </label>
            ))}
            {error && <p role="alert">{error}</p>}
        </fieldset>
    );
}

export default function FarmForm() {
    const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
    const {
        register,
        handleSubmit,
        control,
        setValue,
        setError,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({
        resolver: zodResolver(submitSchema),
        defaultValues: emptyValues,
    });

    // The unit always follows the selected pack.
    const pack = useWatch({ control, name: "eggPack" });
    useEffect(() => {
        const unit = unitForPack(pack);
        if (unit) setValue("quantityUnit", unit, { shouldValidate: true });
    }, [pack, setValue]);

    const onSubmit = async (values: FormValues) => {
        setStatus("idle");
        try {
            const res = await fetch("/api/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(values),
            });
            if (res.status === 201) {
                reset(emptyValues);
                setStatus("success");
                return;
            }
            if (res.status === 400) {
                const { errors: fieldErrors } = await res.json();
                for (const [field, messages] of Object.entries(fieldErrors ?? {})) {
                    setError(field as keyof FormValues, { message: (messages as string[])[0] });
                }
            }
            setStatus("error");
        } catch {
            setStatus("error");
        }
    };

    const err = (name: keyof FormValues) =>
        errors[name] ? <p role="alert">{errors[name]?.message as string}</p> : null;

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <section>
                <h2>Contact</h2>
                <label>Farm name <span aria-hidden>*</span>
                    <input type="text" {...register("farmName")} />
                </label>
                {err("farmName")}
                <label>First name <span aria-hidden>*</span>
                    <input type="text" {...register("firstName")} />
                </label>
                {err("firstName")}
                <label>Last name <span aria-hidden>*</span>
                    <input type="text" {...register("lastName")} />
                </label>
                {err("lastName")}
                <label>Phone Number
                    <input type="tel" {...register("phoneNumber")} />
                </label>
                {err("phoneNumber")}
                <label>Email Address
                    <input type="email" {...register("email")} />
                </label>
                {err("email")}
            </section>

            <section>
                <h2>Location</h2>
                <label>Street Address <span aria-hidden>*</span>
                    <input type="text" {...register("addressLine1")} />
                </label>
                {err("addressLine1")}
                <label>Apt, Suite, Unit
                    <input type="text" {...register("addressLine2")} />
                </label>
                <label>City <span aria-hidden>*</span>
                    <input type="text" {...register("city")} />
                </label>
                {err("city")}
                <label>State <span aria-hidden>*</span>
                    <input type="text" maxLength={2} {...register("state")} />
                </label>
                {err("state")}
                <label>Zipcode <span aria-hidden>*</span>
                    <input type="text" inputMode="numeric" {...register("postalCode")} />
                </label>
                {err("postalCode")}
            </section>

            <section>
                <Radios legend="Type" options={EGG_TYPES} reg={register("eggType")} error={errors.eggType?.message} />
            </section>

            <section>
                <Radios legend="Size" options={EGG_SIZES} reg={register("eggSize")} error={errors.eggSize?.message} />
            </section>

            <section>
                <Radios legend="Grade" options={EGG_GRADES} reg={register("eggGrade")} error={errors.eggGrade?.message} />
            </section>

            <section>
                <Radios legend="Pack" options={PACKS.map((p) => p.value)} reg={register("eggPack")} error={errors.eggPack?.message} />
            </section>

            <section>
                <h2>Quantity</h2>
                <label>Value <span aria-hidden>*</span>
                    <input type="number" min={1} step={1} {...register("quantity", { valueAsNumber: true })} />
                </label>
                {err("quantity")}
                <label>Unit <span aria-hidden>*</span>
                    <input type="text" readOnly {...register("quantityUnit")} />
                </label>
                {err("quantityUnit")}
                <label>Price per Dozen
                    <input type="text" inputMode="decimal" {...register("pricePerDozen")} />
                </label>
                {err("pricePerDozen")}
            </section>

            <section>
                <h2>Start/End</h2>
                <label>Available Start Date
                    <input type="date" {...register("startDate")} />
                </label>
                <label>End Date
                    <input type="date" {...register("endDate")} />
                </label>
                {err("endDate")}
            </section>

            <section>
                <h2>Notes</h2>
                <label>Additional Comments
                    <textarea {...register("notes")} />
                </label>
            </section>

            <button type="submit" disabled={isSubmitting}>Submit</button>
            {status === "success" && <p role="status">Submitted. Thank you!</p>}
            {status === "error" && <p role="alert">Something went wrong. Please try again.</p>}
        </form>
    )
}
