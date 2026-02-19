'use client'
import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'

const links = [
    { href: '/', label: '⚽ Dashboard' },
    { href: '/kadro', label: '👥 Kadro' },
    { href: '/dizilis', label: '🏟 Diziliş' },
    { href: '/maclar', label: '🏆 Maçlar' },
    { href: '/anlar', label: '🎥 Özel Anlar' },
    { href: '/hakkimizda', label: 'ℹ️ Hakkımızda' },
]

export default function Navbar() {
    const [open, setOpen] = useState(false)

    return (
        <nav className="glass sticky top-0 z-50 border-b border-[#00ff8822]">
            <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
                <Link href="/" className="font-['Orbitron'] text-[#00ff88] text-xl font-black tracking-widest">
                    ⚽ HALIsaha
                </Link>

                {/* Desktop */}
                <div className="hidden md:flex gap-6">
                    {links.map(l => (
                        <Link key={l.href} href={l.href}
                            className="text-gray-300 hover:text-[#00ff88] transition-colors text-sm font-semibold tracking-wide">
                            {l.label}
                        </Link>
                    ))}
                    <Link href="/admin" className="px-3 py-1 bg-[#00ff88] text-black rounded font-bold text-sm hover:bg-[#00cc66] transition-colors">
                        Admin
                    </Link>
                </div>

                {/* Mobile Hamburger */}
                <button className="md:hidden text-[#00ff88] text-2xl" onClick={() => setOpen(!open)}>
                    {open ? '✕' : '☰'}
                </button>
            </div>

            {/* Mobile Menu */}
            {open && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                    className="md:hidden glass border-t border-[#00ff8822] px-4 py-4 flex flex-col gap-3">
                    {links.map(l => (
                        <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
                            className="text-gray-300 hover:text-[#00ff88] transition-colors font-semibold py-1">
                            {l.label}
                        </Link>
                    ))}
                    <Link href="/admin" onClick={() => setOpen(false)}
                        className="px-3 py-2 bg-[#00ff88] text-black rounded font-bold text-center">
                        Admin Panel
                    </Link>
                </motion.div>
            )}
        </nav>
    )
}