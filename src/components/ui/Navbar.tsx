'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'

const links = [
    { href: '/', label: 'Dashboard' },
    { href: '/oyuncular', label: 'Oyuncular' },
    { href: '/kadro', label: 'Kadro' },
    { href: '/dizilis', label: 'Diziliş' },
    { href: '/maclar', label: 'Sonuçlar' },
    { href: '/anlar', label: 'Anlar' },
    { href: '/hakkimizda', label: 'Hakkımızda' },
]

export default function Navbar() {
    const [open, setOpen] = useState(false)
    const pathname = usePathname()

    return (
        <nav className="navbar sticky top-0 z-50">
            <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">

                {/* Logo */}
                <Link href="/" className="flex items-center gap-3 group">
                    <div style={{
                        width: '32px', height: '32px',
                        background: 'rgba(245,158,11,0.12)',
                        border: '1px solid rgba(245,158,11,0.3)',
                        borderRadius: '8px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '16px',
                        transition: 'all 0.2s',
                    }}
                        className="group-hover:bg-[rgba(245,158,11,0.2)]"
                    >⚽</div>
                    <span style={{
                        fontFamily: "'Barlow Condensed', sans-serif",
                        fontSize: '20px',
                        fontWeight: 800,
                        letterSpacing: '0.08em',
                        color: 'var(--text)',
                    }}>
                        HALI<span style={{ color: 'var(--gold)' }}>SAHA</span>
                    </span>
                </Link>

                {/* Desktop links */}
                <div className="hidden md:flex items-center gap-1">
                    {links.map(l => {
                        const active = pathname === l.href
                        return (
                            <Link key={l.href} href={l.href} className={`nav-link ${active ? 'active' : ''}`}>
                                {l.label}
                            </Link>
                        )
                    })}
                </div>

                {/* Admin button + mobile toggle */}
                <div className="flex items-center gap-3">
                    <Link href="/admin"
                        style={{
                            padding: '7px 18px',
                            borderRadius: '7px',
                            fontFamily: "'Barlow Condensed', sans-serif",
                            fontSize: '13px',
                            fontWeight: 700,
                            letterSpacing: '0.1em',
                            textTransform: 'uppercase',
                            background: pathname.startsWith('/admin') ? 'var(--gold)' : 'rgba(245,158,11,0.1)',
                            color: pathname.startsWith('/admin') ? '#080c14' : 'var(--gold)',
                            border: '1px solid rgba(245,158,11,0.3)',
                            transition: 'all 0.2s',
                        }}
                        className="hidden md:block hover:bg-[var(--gold)] hover:text-[#080c14]"
                    >
                        Admin
                    </Link>

                    {/* Hamburger */}
                    <button
                        onClick={() => setOpen(!open)}
                        className="md:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5"
                        style={{ color: 'var(--text-2)' }}
                    >
                        <motion.span animate={{ rotate: open ? 45 : 0, y: open ? 6 : 0 }}
                            style={{ display: 'block', height: '1.5px', width: '22px', background: 'currentColor', borderRadius: '1px' }} />
                        <motion.span animate={{ opacity: open ? 0 : 1 }}
                            style={{ display: 'block', height: '1.5px', width: '22px', background: 'currentColor', borderRadius: '1px' }} />
                        <motion.span animate={{ rotate: open ? -45 : 0, y: open ? -6 : 0 }}
                            style={{ display: 'block', height: '1.5px', width: '22px', background: 'currentColor', borderRadius: '1px' }} />
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        style={{
                            overflow: 'hidden',
                            borderTop: '1px solid var(--border)',
                            background: 'rgba(8,12,20,0.97)',
                        }}
                    >
                        <div className="px-4 py-3 flex flex-col gap-1">
                            {links.map(l => {
                                const active = pathname === l.href
                                return (
                                    <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
                                        style={{
                                            padding: '10px 14px',
                                            borderRadius: '8px',
                                            fontFamily: "'Barlow Condensed', sans-serif",
                                            fontSize: '16px',
                                            fontWeight: 700,
                                            letterSpacing: '0.06em',
                                            color: active ? 'var(--gold)' : 'var(--text-2)',
                                            background: active ? 'rgba(245,158,11,0.08)' : 'transparent',
                                        }}
                                    >{l.label}</Link>
                                )
                            })}
                            <Link href="/admin" onClick={() => setOpen(false)}
                                style={{
                                    padding: '10px 14px',
                                    borderRadius: '8px',
                                    marginTop: '4px',
                                    textAlign: 'center',
                                    fontFamily: "'Barlow Condensed', sans-serif",
                                    fontSize: '15px',
                                    fontWeight: 700,
                                    letterSpacing: '0.1em',
                                    background: 'rgba(245,158,11,0.1)',
                                    color: 'var(--gold)',
                                    border: '1px solid rgba(245,158,11,0.25)',
                                }}
                            >Admin Panel</Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    )
}