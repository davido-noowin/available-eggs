'use client'
import Link from 'next/link';
import '../styles/components/Navbar.css';

export default function Navbar() {
    return (
        <nav className='navbar-container'>
            <div className='navbar-title-container'>
                <Link id='link' href="/"><h1>Available Eggs Form</h1></Link>
            </div>
            <div className='navbar-router-container'>
                <Link id='link' href="/status"><span>Status</span></Link>
                <Link id='link' href="/entries"><span>Entries</span></Link>
                <Link id='link' href="/export"><span>Export</span></Link>
            </div>
        </nav>
    )
}