'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'

const labelStyle = {
    fontFamily: "'Barlow Condensed', sans-serif",
    fontSize: '11px', fontWeight: 700, letterSpacing: '0.18em',
    textTransform: 'uppercase' as const, color: 'var(--text-3)',
}

export default function HakkimizdaPage() {
    const [about, setAbout] = useState<any>(null)
    const [copied, setCopied] = useState(false)

    useEffect(() => {
        supabase.from('about').select('*').single().then(({ data }) => setAbout(data))
    }, [])

    const copyIban = () => {
        if (!about?.iban) return
        navigator.clipboard.writeText(about.iban)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const cards = [
        {
            icon: '📍',
            label: 'Saha Konumu',
            color: 'var(--blue)',
            content: (
                <div>
                    <p style={{ color: 'var(--text-2)', fontSize: '15px', margin: '0 0 10px' }}>
                        {about?.location || '—'}
                    </p>
                    {about?.location && (
                        <a
                            href={`https://maps.google.com?q=${encodeURIComponent(about.location)}`}
                            target="_blank" rel="noopener noreferrer"
                            style={{
                                display: 'inline-flex', alignItems: 'center', gap: '6px',
                                padding: '6px 14px', borderRadius: '7px',
                                background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.25)',
                                color: 'var(--blue)', fontSize: '13px', fontWeight: 700,
                                fontFamily: "'Barlow Condensed', sans-serif",
                                letterSpacing: '0.06em', textDecoration: 'none',
                            }}
                        >🗺️ HARİTADA GÖR</a>
                    )}
                </div>
            ),
        },
        {
            icon: '💳',
            label: 'Ödeme IBAN',
            color: 'var(--gold)',
            content: (
                <div>
                    <p style={{
                        fontFamily: 'monospace', fontSize: '15px',
                        color: 'var(--text-2)', margin: '0 0 10px',
                        letterSpacing: '0.06em',
                    }}>{about?.iban || '—'}</p>
                    {about?.iban && (
                        <button onClick={copyIban} style={{
                            display: 'inline-flex', alignItems: 'center', gap: '6px',
                            padding: '6px 14px', borderRadius: '7px', cursor: 'pointer',
                            background: copied ? 'rgba(59,130,246,0.15)' : 'rgba(245,158,11,0.1)',
                            color: copied ? 'var(--blue)' : 'var(--gold)',
                            border: 'none',
                            outline: `2px solid ${copied ? 'rgba(59,130,246,0.3)' : 'rgba(245,158,11,0.25)'}`,
                            fontFamily: "'Barlow Condensed', sans-serif",
                            fontSize: '13px', fontWeight: 700, letterSpacing: '0.06em',
                            transition: 'all 0.2s',
                        }}>
                            {copied ? '✅ KOPYALANDI' : '📋 KOPYALA'}
                        </button>
                    )}
                </div>
            ),
        },
        {
            icon: '💰',
            label: 'Katılım Ücreti',
            color: 'var(--gold)',
            content: (
                <p style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '28px', fontWeight: 900, color: 'var(--gold)',
                    margin: 0, letterSpacing: '0.02em',
                }}>{about?.price_info || '—'}</p>
            ),
        },
        {
            icon: '📝',
            label: 'Hakkımızda',
            color: 'var(--text-2)',
            content: (
                <p style={{ color: 'var(--text-2)', fontSize: '15px', lineHeight: 1.7, margin: 0 }}>
                    {about?.content || '—'}
                </p>
            ),
        },
    ]

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '32px' }}>
                <div style={labelStyle}>Takım Bilgisi</div>
                <h1 style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '36px', fontWeight: 900, letterSpacing: '0.04em',
                    color: 'var(--text)', margin: '2px 0',
                }}>HAKKI<span style={{ color: 'var(--gold)' }}>MIZDA</span></h1>
                <p style={{ color: 'var(--text-3)', fontSize: '13px', margin: 0 }}>
                    Saha bilgileri, ödeme ve iletişim
                </p>
            </motion.div>

            {/* Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
                gap: '14px',
            }}>
                {cards.map((card, i) => (
                    <motion.div key={i}
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        style={{
                            background: 'var(--bg2)',
                            border: `1px solid ${card.color === 'var(--gold)' ? 'rgba(245,158,11,0.15)' : 'var(--border)'}`,
                            borderRadius: '14px', padding: '24px',
                            transition: 'border-color 0.2s, transform 0.2s',
                        }}
                        className="hover:scale-[1.01]"
                    >
                        {/* Card header */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                            <div style={{
                                width: '40px', height: '40px', borderRadius: '10px',
                                background: card.color === 'var(--gold)'
                                    ? 'rgba(245,158,11,0.1)' : card.color === 'var(--blue)'
                                        ? 'rgba(59,130,246,0.1)' : 'rgba(241,245,249,0.06)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '20px', flexShrink: 0,
                            }}>{card.icon}</div>
                            <span style={{
                                fontFamily: "'Barlow Condensed', sans-serif",
                                fontSize: '15px', fontWeight: 800, letterSpacing: '0.06em',
                                color: card.color,
                            }}>{card.label.toUpperCase()}</span>
                        </div>

                        {/* Divider */}
                        <div style={{
                            height: '1px', marginBottom: '14px',
                            background: card.color === 'var(--gold)'
                                ? 'linear-gradient(90deg, rgba(245,158,11,0.3), transparent)'
                                : card.color === 'var(--blue)'
                                    ? 'linear-gradient(90deg, rgba(59,130,246,0.3), transparent)'
                                    : 'linear-gradient(90deg, rgba(241,245,249,0.08), transparent)',
                        }} />

                        {card.content}
                    </motion.div>
                ))}
            </div>
        </div>
    )
}