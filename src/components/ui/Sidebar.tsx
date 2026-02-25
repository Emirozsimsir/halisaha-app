'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const sections = [
    {
        label: 'Ana Menü',
        items: [
            { href: '/', icon: '▦', label: 'Dashboard' },
            { href: '/oyuncular', icon: '◈', label: 'Oyuncular' },
        ]
    },
    {
        label: 'Maç',
        items: [
            { href: '/kadro', icon: '⊞', label: 'Kadro Kur' },
            { href: '/dizilis', icon: '⊟', label: 'Diziliş' },
            { href: '/maclar', icon: '◉', label: 'Sonuçlar' },
        ]
    },
    {
        label: 'İçerik',
        items: [
            { href: '/anlar', icon: '▶', label: 'Özel Anlar' },
            { href: '/hakkimizda', icon: 'ℹ', label: 'Hakkımızda' },
        ]
    },
]

export default function Sidebar() {
    const pathname = usePathname()

    return (
        <aside
            className="hidden lg:flex flex-col w-52 flex-shrink-0 sticky top-16 h-[calc(100vh-64px)] overflow-y-auto"
            style={{
                background: 'rgba(8,12,20,0.6)',
                borderRight: '1px solid var(--border)',
                backdropFilter: 'blur(12px)',
            }}
        >
            <div className="p-3 flex-1">
                {sections.map(section => (
                    <div key={section.label} className="mb-5">
                        {/* Section label */}
                        <div style={{
                            padding: '0 10px',
                            marginBottom: '6px',
                            fontFamily: "'Barlow Condensed', sans-serif",
                            fontSize: '10px',
                            fontWeight: 700,
                            letterSpacing: '0.18em',
                            textTransform: 'uppercase',
                            color: 'var(--text-3)',
                        }}>
                            {section.label}
                        </div>

                        {section.items.map(item => {
                            const active = pathname === item.href
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="sidebar-link mb-0.5"
                                    style={active ? {
                                        color: 'var(--gold)',
                                        background: 'rgba(245,158,11,0.07)',
                                        borderLeftColor: 'var(--gold)',
                                    } : {}}
                                >
                                    <span style={{
                                        fontSize: '14px',
                                        width: '20px',
                                        textAlign: 'center',
                                        opacity: active ? 1 : 0.5,
                                    }}>{item.icon}</span>
                                    <span style={{
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        letterSpacing: '0.01em',
                                    }}>{item.label}</span>
                                </Link>
                            )
                        })}
                    </div>
                ))}
            </div>

            {/* Bottom: Admin shortcut */}
            <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
                <Link href="/admin"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '9px 12px',
                        borderRadius: '8px',
                        background: 'rgba(245,158,11,0.06)',
                        border: '1px solid rgba(245,158,11,0.15)',
                        fontFamily: "'Barlow Condensed', sans-serif",
                        fontSize: '12px',
                        fontWeight: 700,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        color: 'var(--gold)',
                        transition: 'all 0.15s',
                    }}
                    className="hover:bg-[rgba(245,158,11,0.12)]"
                >
                    <span>🔐</span> Admin Panel
                </Link>
            </div>
        </aside>
    )
}