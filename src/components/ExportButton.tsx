'use client'

import { useState } from "react";
import "../styles/components/ExportButton.css";

export default function ExportButton() {
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

    const onExport = async () => {
        setStatus("loading");
        try {
            const res = await fetch("/api/exportcsv");
            if (!res.ok) throw new Error(`Export failed (${res.status})`);

            const blob = await res.blob();
            const name =
                /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ??
                "eggs.csv";
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = name;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            setStatus("success");
        } catch {
            setStatus("error");
        }
    };

    return (
        <div className="export-actions">
            <button type="button" onClick={onExport} disabled={status === "loading"}>
                {status === "loading" ? "Exporting..." : "Export CSV"}
            </button>
            {status === "success" && <p role="status">Export downloaded.</p>}
            {status === "error" && <p role="alert" className="export-error">Something went wrong. Please try again.</p>}
        </div>
    );
}
