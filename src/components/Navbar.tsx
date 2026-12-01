'use client'
import Link from 'next/link'

export default function Navbar() {
    return (
        <nav>
            <Link href="/"><h1>Available Eggs Form</h1></Link>
            <Link href="/status"><span>Status</span></Link>
            <Link href="/entries"><span>Entries</span></Link>
            <Link href="/export"><span>Export</span></Link>
        </nav>
    )
}