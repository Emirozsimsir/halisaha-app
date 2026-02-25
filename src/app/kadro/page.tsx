'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { Player } from '@/types'

const labelStyle = {
    fontFamily: "'Barlow Condensed', sans-serif",
    fontSize: '11px', fontWeight: 700, letterSpacing: '0.18em',
    textTransform: 'uppercase' as const, color: 'var(--text-3)',
}

function PlayerChip({ player, from, onDragStart }: {
    player: Player; from: string; onDragStart: () => void
}) {
    const accent = player.theme_color || '#f59e0b'
    return (
        <div
            draggable
            onDragStart={onDragStart}
            style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '7px 10px', borderRadius: '8px', cursor: 'grab',
                background: 'rgba(8,12,20,0.5)',
                border: `1px solid ${accent}33`,
                userSelect: 'none', transition: 'border-color 0.15s, transform 0.1s',
            }}
            className="active:scale-95 hover:border-opacity-60"
        >
            {player.photo_url ? (
                <img src={player.photo_url} style={{ width: '26px', height: '26px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
            ) : (
                <div style={{
                    width: '26px', height: '26px', borderRadius: '50%', flexShrink: 0,
                    background: `${accent}18`, border: `1px solid ${accent}44`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: "'Barlow Condensed', sans-serif", fontSize: '12px', fontWeight: 800, color: accent,
                }}>{player.name.charAt(0)}</div>
            )}
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap' }}>
                {player.name}
            </span>
        </div>
    )
}

function DropZone({ label, team, players: list, color, onDrop, onDragStart }: {
    label: string; team: string; players: Player[]; color: string;
    onDrop: () => void; onDragStart: (p: Player) => void
}) {
    const [over, setOver] = useState(false)
    return (
        <div
            style={{
                flex: 1, borderRadius: '14px', padding: '16px', minHeight: '240px',
                background: over ? `${color}06` : 'var(--bg2)',
                border: `1px solid ${over ? color + '55' : color + '22'}`,
                transition: 'all 0.15s',
            }}
            onDragOver={e => { e.preventDefault(); setOver(true) }}
            onDragLeave={() => setOver(false)}
            onDrop={() => { setOver(false); onDrop() }}
        >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '16px', fontWeight: 800, letterSpacing: '0.06em', color,
                }}>{label}</span>
                <span style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '13px', fontWeight: 700,
                    padding: '2px 10px', borderRadius: '999px',
                    background: `${color}15`, color,
                    border: `1px solid ${color}30`,
                }}>{list.length} / 7</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {list.map(p => (
                    <PlayerChip key={p.id} player={p} from={team} onDragStart={() => onDragStart(p)} />
                ))}
            </div>
            {list.length === 0 && (
                <div style={{
                    border: `2px dashed ${color}25`, borderRadius: '10px',
                    padding: '32px 16px', textAlign: 'center', marginTop: '8px',
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '13px', fontWeight: 700, letterSpacing: '0.08em',
                    color: 'var(--text-3)',
                }}>
                    Oyuncuları buraya sürükle
                </div>
            )}
        </div>
    )
}

export default function KadroPage() {
    const [allPlayers, setAllPlayers] = useState<Player[]>([])
    const [pool, setPool] = useState<Player[]>([])
    const [teamA, setTeamA] = useState<Player[]>([])
    const [teamB, setTeamB] = useState<Player[]>([])
    const [dragging, setDragging] = useState<{ player: Player; from: 'pool' | 'A' | 'B' } | null>(null)
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)

    useEffect(() => {
        supabase.from('players').select('*').then(({ data }) => {
            if (data) { setAllPlayers(data); setPool(data) }
        })
    }, [])

    const handleDrop = (target: 'pool' | 'A' | 'B') => {
        if (!dragging) return
        const { player, from } = dragging
        if (from === target) return
        if (target === 'A' && teamA.length >= 7) return
        if (target === 'B' && teamB.length >= 7) return

        if (from === 'pool') setPool(p => p.filter(x => x.id !== player.id))
        else if (from === 'A') setTeamA(p => p.filter(x => x.id !== player.id))
        else setTeamB(p => p.filter(x => x.id !== player.id))

        if (target === 'pool') setPool(p => [...p, player])
        else if (target === 'A') setTeamA(p => [...p, player])
        else setTeamB(p => [...p, player])

        setDragging(null)
    }

    const saveSquad = async () => {
        setSaving(true)
        try {
            const match_id = crypto.randomUUID()
            await supabase.from('matches').insert({
                id: match_id,
                date: new Date().toISOString().split('T')[0],
            })
            const squads = [
                ...teamA.map(p => ({ match_id, player_id: p.id, team: 'A' })),
                ...teamB.map(p => ({ match_id, player_id: p.id, team: 'B' })),
            ]
            await supabase.from('match_squads').insert(squads)
            setSaved(true)
            setTimeout(() => setSaved(false), 3000)
        } finally { setSaving(false) }
    }

    const reset = () => { setPool(allPlayers); setTeamA([]); setTeamB([]) }

    return (
        <div style={{ maxWidth: '1300px', margin: '0 auto' }}>

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '24px' }}>
                <div style={labelStyle}>Haftalık Maç</div>
                <h1 style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '36px', fontWeight: 900, letterSpacing: '0.04em',
                    color: 'var(--text)', margin: '2px 0',
                }}>KADRO <span style={{ color: 'var(--gold)' }}>OLUŞTUR</span></h1>
                <p style={{ color: 'var(--text-3)', fontSize: '13px', margin: 0 }}>
                    Oyuncuları sürükle bırak ile iki takıma dağıt · Maks 7 kişi/takım
                </p>
            </motion.div>

            {/* Saved toast */}
            {saved && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    style={{
                        padding: '12px 20px', borderRadius: '10px', marginBottom: '16px',
                        background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
                        color: 'var(--gold)',
                        fontFamily: "'Barlow Condensed', sans-serif",
                        fontSize: '15px', fontWeight: 700,
                    }}
                >✅ Kadro başarıyla kaydedildi!</motion.div>
            )}

            {/* Drop zones */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <DropZone
                    label="TAKIM A" team="A" players={teamA} color="var(--gold)"
                    onDrop={() => handleDrop('A')}
                    onDragStart={p => setDragging({ player: p, from: 'A' })}
                />
                <DropZone
                    label="HAVUZ" team="pool" players={pool} color="var(--text-2)"
                    onDrop={() => handleDrop('pool')}
                    onDragStart={p => setDragging({ player: p, from: 'pool' })}
                />
                <DropZone
                    label="TAKIM B" team="B" players={teamB} color="var(--blue)"
                    onDrop={() => handleDrop('B')}
                    onDragStart={p => setDragging({ player: p, from: 'B' })}
                />
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button onClick={saveSquad} disabled={saving || (teamA.length === 0 && teamB.length === 0)}
                    style={{
                        padding: '11px 32px', borderRadius: '9px', cursor: 'pointer', border: 'none',
                        background: 'var(--gold)', color: '#080c14',
                        fontFamily: "'Barlow Condensed', sans-serif",
                        fontSize: '16px', fontWeight: 800, letterSpacing: '0.08em',
                        opacity: (saving || (teamA.length === 0 && teamB.length === 0)) ? 0.5 : 1,
                        transition: 'all 0.2s',
                    }}>
                    {saving ? 'Kaydediliyor...' : '💾 KADROYU KAYDET'}
                </button>
                <button onClick={reset} style={{
                    padding: '11px 24px', borderRadius: '9px', cursor: 'pointer',
                    background: 'transparent', color: 'var(--text-3)',
                    border: '1px solid var(--border-2)',
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '15px', fontWeight: 700,
                    transition: 'all 0.2s',
                }}>🔄 Sıfırla</button>
            </div>
        </div>
    )
}