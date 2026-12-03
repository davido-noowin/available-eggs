'use client'

import { useState, useEffect } from 'react';
import '../../../styles/pages/Status.css';

type Health = {
    message: string,
}

export default function Status() {
    const [data, setData] = useState<Health | null>(null);
    const [status, setStatus] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        let cancelled = false;
        let timedOut = false;
        const timeout = setTimeout(() => { timedOut = true; controller.abort(); }, 5000);

        async function loadData() {
            try {
                const res = await fetch('/api/healthz', { signal: controller.signal });
                setStatus(res.status);

                const body = await res.json().catch(() => null);
                if (!res.ok) {
                    throw new Error(body?.message ?? `Health check failed (${res.status})`);
                }
                setData(body);
            } catch (e) {
                if (cancelled) return;
                if (timedOut) {
                    setError("Request timed out");
                } else {
                    setError(e instanceof Error ? e.message : "Unknown error");
                }
            } finally {
                clearTimeout(timeout);
            }
        }
        loadData();

        return () => {
            cancelled = true;
            clearTimeout(timeout);
            controller.abort();
        };
    }, []);

    return (
        <div className="status-container">
            {error ? (
                <>
                    <p className="status-text">Something went wrong: {error}</p>
                    {status !== null && <p className="status-text">{status}</p>}
                </>
            ) : !data ? (
                <p className="status-text">Checking status...</p>
            ) : (
                <>
                    <p className="status-text">Status: {data.message}</p>
                    <p className="status-text">{status}</p>
                </>
            )}
        </div>
    )
}
