'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { Player } from '@/types'
import PlayerCard from '@/components/ui/PlayerCard'

const positions = ['Tümü', 'GK', 'DEF', 'MID', 'FWD']

const labelStyle = {
    fontFamily: "'Barlow Condensed', sans-serif",
    fontSize: '11px', fontWeight: 700, letterSpacing: '0.18em',
    textTransform: 'uppercase' as const, color: 'var(--text-3)',
}

export default function OyuncularPage() {
    const [players, setPlayers] = useState<Player[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [position, setPosition] = useState('Tümü')

    useEffect(() => {
        supabase.from('players').select('*').order('created_at', { ascending: false })
            .then(({ data }) => { setPlayers(data || []); setLoading(false) })
    }, [])

    const filtered = players.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
        const matchPos = position === 'Tümü' || p.position === position
        return matchSearch && matchPos
    })

    return (
        <div style={{ maxWidth: '1300px', margin: '0 auto' }}>

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '24px' }}>
                <div style={labelStyle}>Takım Kadrosu</div>
                <h1 style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '36px', fontWeight: 900,
                    color: 'var(--text)', letterSpacing: '0.04em', margin: '2px 0',
                }}>
                    OYUNCU <span style={{ color: 'var(--gold)' }}>KADROSU</span>
                </h1>
            </motion.div>

            {/* Search & Filter */}
            <motion.div
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                style={{
                    display: 'flex', flexWrap: 'wrap', gap: '10px',
                    padding: '14px 16px', borderRadius: '12px', marginBottom: '16px',
                    background: 'var(--bg2)', border: '1px solid var(--border)',
                }}
            >
                <input
                    type="text"
                    placeholder="Oyuncu ara..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    style={{
                        flex: 1, minWidth: '180px',
                        padding: '8px 14px', borderRadius: '8px',
                        background: 'rgba(8,12,20,0.7)', border: '1px solid var(--border-2)',
                        color: 'var(--text)', fontSize: '14px',
                        fontFamily: "'Inter', sans-serif", outline: 'none',
                    }}
                />
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {positions.map(pos => {
                        const active = position === pos
                        return (
                            <button key={pos} onClick={() => setPosition(pos)} style={{
                                padding: '7px 16px', borderRadius: '7px', cursor: 'pointer',
                                fontFamily: "'Barlow Condensed', sans-serif",
                                fontSize: '13px', fontWeight: 700, letterSpacing: '0.08em',
                                background: active ? 'var(--gold)' : 'rgba(241,245,249,0.05)',
                                color: active ? '#080c14' : 'var(--text-3)',
                                border: `1px solid ${active ? 'var(--gold)' : 'var(--border-2)'}`,
                                transition: 'all 0.15s',
                            }}>{pos}</button>
                        )
                    })}
                </div>
            </motion.div>

            {/* Stats strip */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
                {[
                    { label: 'Toplam', value: players.length, color: 'var(--gold)' },
                    { label: 'Gösterilen', value: filtered.length, color: 'var(--blue)' },
                    { label: 'Özel', value: players.filter(p => p.is_special).length, color: '#f59e0b' },
                ].map((s, i) => (
                    <div key={i} style={{
                        padding: '6px 14px', borderRadius: '8px',
                        background: 'var(--bg2)', border: '1px solid var(--border)',
                        display: 'flex', alignItems: 'center', gap: '8px',
                    }}>
                        <span style={{
                            fontFamily: "'Barlow Condensed', sans-serif",
                            fontSize: '20px', fontWeight: 900, color: s.color,
                        }}>{s.value}</span>
                        <span style={{ fontSize: '12px', color: 'var(--text-3)', fontWeight: 600 }}>{s.label}</span>
                    </div>
                ))}
            </div>

            {/* Grid */}
            {loading ? (
                <div style={{
                    textAlign: 'center', padding: '80px 0',
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '18px', color: 'var(--text-3)', letterSpacing: '0.1em',
                }}>Yükleniyor...</div>
            ) : filtered.length === 0 ? (
                <div style={{
                    textAlign: 'center', padding: '80px 0',
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '20px', color: 'var(--text-3)',
                }}>Oyuncu bulunamadı</div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                    gap: '16px',
                }}>
                    {filtered.map((player, i) => (
                        <motion.div key={player.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            style={{ display: 'flex', justifyContent: 'center' }}
                        >
                            <PlayerCard player={player} />
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    )
}