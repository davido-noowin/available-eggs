'use client'

import { useState, useEffect } from 'react';

type Status = {
    message: string,
}

export default function Status() {
    const [data, setData] = useState<Status | null>(null);
    const [status, setStatus] = useState<number | null>(null);
    useEffect(() => {
        async function loadData() {
            try {
                const res = await fetch('/api/healthz')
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
        <div>
            status page
            {data?.message}
            {status}
        </div>
    )
}