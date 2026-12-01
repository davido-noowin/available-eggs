'use client'
import Navbar from "./Navbar";
import "../styles/components/Header.css";

export default function Header() {
    return (
        <header className="header-container">
            <div className="accent-container">
                <div className="accent-line"> </div>
            </div>
            <div className="header-navbar-container">
                <Navbar />
            </div>
        </header>
    )
}