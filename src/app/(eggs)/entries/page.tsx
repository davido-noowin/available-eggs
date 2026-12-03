"use client";

import { useEffect, useState } from "react";
import EntryTable from "@/components/EntryTable";
import { FormSchema } from "@/db/schema/form";

export default function Entries() {
    const [entries, setEntries] = useState<FormSchema[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        fetch("/api/entries", { signal: controller.signal })
            .then((res) => {
                if (!res.ok) throw new Error(`Failed to load entries (${res.status})`);
                return res.json();
            })
            .then(setEntries)
            .catch((e) => {
                if (e.name !== "AbortError") setError(e.message);
            });

        return () => controller.abort();
    }, []);

    return (
        <div>
            <h1>Entries</h1>
            {error ? (
                <p>Something went wrong: {error}</p>
            ) : !entries ? (
                <p>Loading entries...</p>
            ) : (
                <EntryTable data={entries} />
            )}
        </div>
    )
}
