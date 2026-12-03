'use client'

import { useState, useEffect } from 'react';
import '../../../styles/pages/Status.css';

type Status = {
    message: string,
}

export default function Status() {
    const [data, setData] = useState<Status | null>(null);
    const [status, setStatus] = useState<number | null>(null);
    useEffect(() => {
        async function loadData() {
            try {
                const res = await fetch('/api/healthz', {
                    signal: AbortSignal.timeout(5000),
                });
                setStatus(res.status);

                const result = await res.json();
                console.log(result);
                setData(result);
            } catch (e) {
                if (e instanceof Error) {
                    throw e
                }
            }
        }
        loadData();
    }, []);

    return (
        <div className="status-container">
            <p className="status-text">Status:{data?.message}</p>
            <p className="status-text">{status}</p>
        </div>
    )
}