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
    US_STATES,
    type Option,
    type SubmitInput,
    type SubmitValues,
} from "@/lib/validation/form";
import "../styles/components/FarmForm.css";

// Fields hold the raw input type; the resolver hands onSubmit the parsed output.
type FormValues = SubmitInput;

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
    options: readonly Option[];
    reg: UseFormRegisterReturn;
    error?: string;
}) {
    return (
        <fieldset className="radio-group">
            <legend>{legend} <span className="required" aria-hidden>*</span></legend>
            <div className="radio-options">
                {options.map((opt) => (
                    <label key={opt.value} className="radio-pill">
                        <input type="radio" value={opt.value} {...reg} />
                        <span className="radio-text">{opt.label}</span>
                    </label>
                ))}
            </div>
            {error && <p role="alert" className="field-error">{error}</p>}
        </fieldset>
    );
}

function Field({ label, required, error, className, children }: {
    label: string;
    required?: boolean;
    error?: string;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <div className={`field ${className ?? ""}`}>
            <label>
                <span className="label-text">
                    {label}
                    {required && <span className="required" aria-hidden> *</span>}
                </span>
                {children}
            </label>
            {error && <p role="alert" className="field-error">{error}</p>}
        </div>
    );
}

// Compact dropdown anchored directly under the input (replaces the native datalist popup).
function StateCombobox({ reg, value, onPick }: {
    reg: UseFormRegisterReturn;
    value: string;
    onPick: (code: string) => void;
}) {
    const [open, setOpen] = useState(false);
    const q = value.trim().toLowerCase();
    const matches = US_STATES.filter(
        (s) => !q || s.code.toLowerCase().startsWith(q) || s.name.toLowerCase().includes(q),
    );
    return (
        <div className="combo">
            <input
                type="text"
                maxLength={2}
                autoComplete="off"
                {...reg}
                onFocus={() => setOpen(true)}
                onBlur={(e) => { reg.onBlur(e); setOpen(false); }}
                onChange={(e) => { reg.onChange(e); setOpen(true); }}
            />
            {open && matches.length > 0 && (
                <ul className="combo-list" role="listbox">
                    {matches.map((s) => (
                        <li
                            key={s.code}
                            role="option"
                            aria-selected={s.code === value}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                onPick(s.code);
                                setOpen(false);
                            }}
                        >
                            <strong>{s.code}</strong> {s.name}
                        </li>
                    ))}
                </ul>
            )}
        </div>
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
    } = useForm<FormValues, unknown, SubmitValues>({
        resolver: zodResolver(submitSchema),
        defaultValues: emptyValues,
    });

    // The unit always follows the selected pack.
    const stateValue = useWatch({ control, name: "state" });
    const startDate = useWatch({ control, name: "startDate" });
    const pack = useWatch({ control, name: "eggPack" });
    useEffect(() => {
        const unit = unitForPack(pack);
        if (unit) setValue("quantityUnit", unit, { shouldValidate: true });
    }, [pack, setValue]);

    const onSubmit = async (values: SubmitValues) => {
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

    const msg = (name: keyof FormValues) => errors[name]?.message as string | undefined;

    return (
        <form className="farm-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <section className="form-section">
                <h2>Contact</h2>
                <div className="field-row">
                    <Field label="Farm name" required error={msg("farmName")}>
                        <input type="text" {...register("farmName")} />
                    </Field>
                    <Field label="First name" required error={msg("firstName")}>
                        <input type="text" {...register("firstName")} />
                    </Field>
                    <Field label="Last name" required error={msg("lastName")}>
                        <input type="text" {...register("lastName")} />
                    </Field>
                </div>
                <div className="field-row">
                    <Field label="Phone Number" error={msg("phoneNumber")}>
                        <input type="tel" {...register("phoneNumber")} />
                    </Field>
                    <Field label="Email Address" error={msg("email")}>
                        <input type="email" {...register("email")} />
                    </Field>
                </div>
            </section>

            <section className="form-section">
                <h2>Location</h2>
                <div className="field-row">
                    <Field label="Street Address" required error={msg("addressLine1")} className="field-wide">
                        <input type="text" {...register("addressLine1")} />
                    </Field>
                    <Field label="Apt, Suite, Unit" error={msg("addressLine2")}>
                        <input type="text" {...register("addressLine2")} />
                    </Field>
                    <Field label="City" required error={msg("city")}>
                        <input type="text" {...register("city")} />
                    </Field>
                    <Field label="State" required error={msg("state")} className="field-narrow">
                        <StateCombobox
                            reg={register("state", { setValueAs: (v: string) => v.toUpperCase() })}
                            value={stateValue ?? ""}
                            onPick={(code) => setValue("state", code, { shouldValidate: true })}
                        />
                    </Field>
                    <Field label="Zipcode" required error={msg("postalCode")} className="field-narrow">
                        <input type="text" inputMode="numeric" {...register("postalCode")} />
                    </Field>
                </div>
            </section>

            <section className="form-section">
                <Radios legend="Type" options={EGG_TYPES} reg={register("eggType")} error={errors.eggType?.message} />
            </section>

            <section className="form-section">
                <Radios legend="Size" options={EGG_SIZES} reg={register("eggSize")} error={errors.eggSize?.message} />
            </section>

            <section className="form-section">
                <Radios legend="Grade" options={EGG_GRADES} reg={register("eggGrade")} error={errors.eggGrade?.message} />
            </section>

            <section className="form-section">
                <Radios legend="Pack" options={PACKS} reg={register("eggPack")} error={errors.eggPack?.message} />
            </section>

            <section className="form-section">
                <h2>Quantity</h2>
                <div className="field-row">
                    <Field label="Value" required error={msg("quantity")}>
                        <input type="number" min={1} step={1} {...register("quantity", { valueAsNumber: true })} />
                    </Field>
                    <Field label="Unit" required error={msg("quantityUnit")} className="field-narrow">
                        <input type="text" readOnly {...register("quantityUnit")} />
                    </Field>
                    <Field label="Price per Dozen" error={msg("pricePerDozen")}>
                        <input type="text" inputMode="decimal" {...register("pricePerDozen")} />
                    </Field>
                </div>
            </section>

            <section className="form-section">
                <h2>Start/End</h2>
                <div className="field-row">
                    <Field label="Available Start Date" error={msg("startDate")}>
                        <input type="date" {...register("startDate")} />
                    </Field>
                    <Field label="End Date" error={msg("endDate")}>
                        <input type="date" min={startDate || undefined} {...register("endDate")} />
                    </Field>
                </div>
            </section>

            <section className="form-section">
                <h2>Notes</h2>
                <Field label="Additional Comments" error={msg("notes")}>
                    <textarea {...register("notes")} />
                </Field>
            </section>

            <div className="form-actions">
                <button type="submit" disabled={isSubmitting}>Submit</button>
                {status === "success" && <p role="status" className="form-status">Submitted. Thank you!</p>}
                {status === "error" && <p role="alert" className="field-error">Something went wrong. Please try again.</p>}
            </div>
        </form>
    )
}
