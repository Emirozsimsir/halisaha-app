'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { Match } from '@/types'

const LS = {
    fontFamily: "'Barlow Condensed', sans-serif",
    fontSize: '10px', fontWeight: 700 as const,
    letterSpacing: '0.18em',
    textTransform: 'uppercase' as const,
    color: 'var(--text-3)',
}

/* ── Confetti ── */
const CONFETTI_COLORS = ['#f59e0b', '#fbbf24', '#3b82f6', '#60a5fa', '#f1f5f9', '#ef4444']
function Confetti() {
    const pieces = Array.from({ length: 70 }, (_, i) => ({
        id: i,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        x: Math.random() * 100,
        delay: Math.random() * 1.8,
        dur: 2.5 + Math.random() * 2,
        size: 6 + Math.random() * 8,
        round: Math.random() > 0.5,
    }))
    return (
        <>
            {pieces.map(p => (
                <motion.div key={p.id}
                    initial={{ y: -20, x: `${p.x}vw`, opacity: 1, rotate: 0 }}
                    animate={{ y: '115vh', rotate: 900, opacity: 0 }}
                    transition={{ duration: p.dur, delay: p.delay, ease: 'linear' }}
                    style={{
                        position: 'fixed', top: 0, left: 0, zIndex: 9999, pointerEvents: 'none',
                        width: `${p.size}px`, height: `${p.size * (p.round ? 1 : 0.4)}px`,
                        background: p.color, borderRadius: p.round ? '50%' : '2px',
                    }}
                />
            ))}
        </>
    )
}

/* ── Winner Overlay ── */
function WinnerOverlay({ winner, onClose }: { winner: string; onClose: () => void }) {
    useEffect(() => { const t = setTimeout(onClose, 5500); return () => clearTimeout(t) }, [onClose])
    const isA = winner.includes('A')
    const color = isA ? '#f59e0b' : '#3b82f6'
    return (
        <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
                position: 'fixed', inset: 0, zIndex: 9998,
                background: 'rgba(8,12,20,0.92)', backdropFilter: 'blur(8px)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
        >
            <Confetti />
            <motion.div
                initial={{ scale: 0.2, y: 60 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: 'spring', bounce: 0.35, duration: 0.8 }}
                onClick={e => e.stopPropagation()}
                style={{
                    textAlign: 'center', padding: '60px 56px',
                    background: 'linear-gradient(160deg, #111b2a, #080c14)',
                    border: `1px solid ${color}55`,
                    borderRadius: '24px',
                    boxShadow: `0 0 60px ${color}40, 0 0 120px ${color}15, 0 40px 100px rgba(0,0,0,0.8)`,
                    maxWidth: '420px', width: '90vw',
                }}
            >
                <motion.div
                    animate={{ y: [0, -12, 0], rotate: [0, 4, -4, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity }}
                    style={{ fontSize: '88px', marginBottom: '20px' }}
                >🏆</motion.div>
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <div style={{ ...LS, marginBottom: '8px' }}>KAZANAN</div>
                    <div style={{
                        fontFamily: "'Barlow Condensed', sans-serif",
                        fontSize: '52px', fontWeight: 900, lineHeight: 1,
                        color, textShadow: `0 0 40px ${color}80`,
                    }}>{winner}</div>
                    <div style={{
                        fontFamily: "'Barlow Condensed', sans-serif",
                        fontSize: '24px', fontWeight: 700,
                        color: 'var(--text)', marginTop: '8px',
                    }}>KAZANDI! 🎉</div>
                </motion.div>
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}
                    style={{ marginTop: '28px', color: 'var(--text-3)', fontSize: '12px', cursor: 'pointer' }}>
                    Kapatmak için tıkla
                </motion.p>
            </motion.div>
        </motion.div>
    )
}

/* ── Score Bar ── */
function ScoreBar({ a, b }: { a: number; b: number }) {
    const total = a + b || 1
    const pctA = Math.round((a / total) * 100)
    return (
        <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span style={{ ...LS, color: '#f59e0b', fontSize: '9px' }}>TAKIM A</span>
                <span style={{ ...LS, color: '#3b82f6', fontSize: '9px' }}>TAKIM B</span>
            </div>
            <div style={{ display: 'flex', height: '6px', borderRadius: '3px', overflow: 'hidden', background: 'var(--border)' }}>
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pctA}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    style={{ background: '#f59e0b', borderRadius: '3px 0 0 3px' }}
                />
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${100 - pctA}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut', delay: 0.05 }}
                    style={{ background: '#3b82f6', borderRadius: '0 3px 3px 0' }}
                />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '10px', color: 'var(--text-3)' }}>{pctA}%</span>
                <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '10px', color: 'var(--text-3)' }}>{100 - pctA}%</span>
            </div>
        </div>
    )
}

/* ── Main ── */
export default function MaclarPage() {
    const [matches, setMatches] = useState<Match[]>([])
    const [loading, setLoading] = useState(true)
    const [winner, setWinner] = useState<string | null>(null)
    const [expanded, setExpanded] = useState<string | null>(null)

    useEffect(() => {
        supabase.from('matches').select('*').order('date', { ascending: false })
            .then(({ data }) => { setMatches(data || []); setLoading(false) })
    }, [])

    // Aggregate stats
    const total = matches.length
    const winsA = matches.filter(m => (m.score_team_a ?? 0) > (m.score_team_b ?? 0)).length
    const winsB = matches.filter(m => (m.score_team_b ?? 0) > (m.score_team_a ?? 0)).length
    const draws = total - winsA - winsB
    const totalGoals = matches.reduce((s, m) => s + (m.score_team_a ?? 0) + (m.score_team_b ?? 0), 0)
    const avgGoals = total > 0 ? (totalGoals / total).toFixed(1) : '–'
    const highestMatch = [...matches].sort((a, b) =>
        ((b.score_team_a ?? 0) + (b.score_team_b ?? 0)) - ((a.score_team_a ?? 0) + (a.score_team_b ?? 0))
    )[0]

    // MVP counts
    const mvpMap: Record<string, number> = {}
    matches.forEach(m => { if ((m as any).mvp) mvpMap[(m as any).mvp] = (mvpMap[(m as any).mvp] || 0) + 1 })
    const topMvp = Object.entries(mvpMap).sort((a, b) => b[1] - a[1])[0]

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>

            <AnimatePresence>
                {winner && <WinnerOverlay winner={winner} onClose={() => setWinner(null)} />}
            </AnimatePresence>

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '28px' }}>
                <div style={LS}>Geçmiş Karşılaşmalar</div>
                <h1 style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '42px', fontWeight: 900, color: 'var(--text)',
                    letterSpacing: '0.04em', margin: '4px 0 6px', lineHeight: 1,
                }}>
                    MAÇ <span style={{ color: 'var(--gold)' }}>SONUÇLARI</span>
                </h1>
                <p style={{ color: 'var(--text-3)', fontSize: '13px', margin: 0 }}>
                    {total > 0 ? `${total} maç · ${totalGoals} toplam gol · ortalama ${avgGoals} gol/maç` : 'Henüz maç girilmedi'}
                </p>
            </motion.div>

            {/* Stats strip */}
            {total > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 }}
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, 1fr)',
                        gap: '10px',
                        marginBottom: '24px',
                    }}
                >
                    {[
                        { label: 'Takım A Galibiyet', value: winsA, sub: `${total > 0 ? Math.round(winsA / total * 100) : 0}%`, color: '#f59e0b' },
                        { label: 'Takım B Galibiyet', value: winsB, sub: `${total > 0 ? Math.round(winsB / total * 100) : 0}%`, color: '#3b82f6' },
                        { label: 'Beraberlik', value: draws, sub: `${total > 0 ? Math.round(draws / total * 100) : 0}%`, color: 'var(--text-3)' },
                        { label: 'Maç Başı Gol', value: avgGoals, sub: `${totalGoals} toplam`, color: '#10b981' },
                    ].map((s, i) => (
                        <motion.div key={s.label}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.08 + i * 0.05 }}
                            style={{
                                background: 'var(--bg2)',
                                border: '1px solid var(--border)',
                                borderRadius: '12px',
                                padding: '14px 16px',
                            }}
                        >
                            <div style={{
                                fontFamily: "'Barlow Condensed', sans-serif",
                                fontSize: '34px', fontWeight: 900,
                                color: s.color, lineHeight: 1, marginBottom: '3px',
                            }}>{s.value}</div>
                            <div style={{ ...LS, fontSize: '9px', marginBottom: '2px' }}>{s.label}</div>
                            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '11px', color: 'var(--text-3)', fontWeight: 600 }}>{s.sub}</div>
                        </motion.div>
                    ))}
                </motion.div>
            )}

            {/* Head-to-head bar */}
            {total > 0 && (
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.18 }}
                    style={{
                        background: 'var(--bg2)', border: '1px solid var(--border)',
                        borderRadius: '12px', padding: '16px 20px', marginBottom: '20px',
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '20px', fontWeight: 800, color: '#f59e0b' }}>
                            {winsA} <span style={{ fontSize: '12px', color: 'var(--text-3)', fontWeight: 600 }}>GALİBİYET</span>
                        </div>
                        <div style={{ ...LS }}>Genel Durum</div>
                        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '20px', fontWeight: 800, color: '#3b82f6', textAlign: 'right' }}>
                            {winsB} <span style={{ fontSize: '12px', color: 'var(--text-3)', fontWeight: 600 }}>GALİBİYET</span>
                        </div>
                    </div>
                    {/* H2H bar */}
                    <div style={{ display: 'flex', height: '8px', borderRadius: '4px', overflow: 'hidden', background: 'var(--border)' }}>
                        {winsA > 0 && (
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${(winsA / total) * 100}%` }}
                                transition={{ duration: 0.7, ease: 'easeOut' }}
                                style={{ background: 'linear-gradient(90deg, #f59e0b, #fbbf24)', height: '100%' }}
                            />
                        )}
                        {draws > 0 && (
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${(draws / total) * 100}%` }}
                                transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 }}
                                style={{ background: 'rgba(100,116,139,0.4)', height: '100%' }}
                            />
                        )}
                        {winsB > 0 && (
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${(winsB / total) * 100}%` }}
                                transition={{ duration: 0.7, ease: 'easeOut', delay: 0.15 }}
                                style={{ background: 'linear-gradient(90deg, #3b82f6, #60a5fa)', height: '100%' }}
                            />
                        )}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                        <span style={{ ...LS, color: '#f59e0b', fontSize: '8px' }}>Takım A</span>
                        {draws > 0 && <span style={{ ...LS, fontSize: '8px' }}>{draws} beraberlik</span>}
                        <span style={{ ...LS, color: '#3b82f6', fontSize: '8px' }}>Takım B</span>
                    </div>
                </motion.div>
            )}

            {/* Match list */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-3)', fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: '0.2em' }}>
                    YÜKLENİYOR...
                </div>
            ) : matches.length === 0 ? (
                <div style={{
                    textAlign: 'center', padding: '80px 20px',
                    background: 'var(--bg2)', border: '1px solid var(--border)',
                    borderRadius: '16px',
                }}>
                    <div style={{ fontSize: '40px', marginBottom: '12px' }}>🏟️</div>
                    <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '18px', fontWeight: 700, color: 'var(--text-3)', letterSpacing: '0.12em' }}>
                        HENÜZ MAÇ SONUCU GİRİLMEMİŞ
                    </div>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {matches.map((match, idx) => {
                        const aScore = match.score_team_a ?? 0
                        const bScore = match.score_team_b ?? 0
                        const aWon = aScore > bScore
                        const bWon = bScore > aScore
                        const isDraw = !aWon && !bWon
                        const isOpen = expanded === match.id
                        const mvp = (match as any).mvp as string | undefined
                        const isHighest = highestMatch?.id === match.id && total > 1

                        return (
                            <motion.div key={match.id}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                style={{
                                    background: 'var(--bg2)',
                                    border: `1px solid ${isOpen ? 'var(--border-2)' : 'var(--border)'}`,
                                    borderRadius: '14px',
                                    overflow: 'hidden',
                                    transition: 'border-color 0.2s',
                                }}
                            >
                                {/* Highest score badge */}
                                {isHighest && (
                                    <div style={{
                                        background: 'linear-gradient(90deg, rgba(245,158,11,0.12), transparent)',
                                        borderBottom: '1px solid rgba(245,158,11,0.15)',
                                        padding: '5px 20px',
                                        fontFamily: "'Barlow Condensed', sans-serif",
                                        fontSize: '9px', fontWeight: 700,
                                        color: '#f59e0b', letterSpacing: '0.18em',
                                    }}>⚡ EN GOLCÜ MAÇ</div>
                                )}

                                {/* Main row — clickable */}
                                <div
                                    onClick={() => setExpanded(isOpen ? null : match.id)}
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: '1fr auto 1fr',
                                        alignItems: 'center',
                                        padding: '16px 24px',
                                        gap: '12px',
                                        cursor: 'pointer',
                                        position: 'relative',
                                    }}
                                >
                                    {/* Team A */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{
                                            width: '42px', height: '42px', borderRadius: '50%', flexShrink: 0,
                                            background: `rgba(245,158,11,${aWon ? '0.15' : '0.06'})`,
                                            border: `2px solid ${aWon ? '#f59e0b' : 'rgba(245,158,11,0.2)'}`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontFamily: "'Barlow Condensed', sans-serif",
                                            fontSize: '16px', fontWeight: 900, color: '#f59e0b',
                                            boxShadow: aWon ? '0 0 16px rgba(245,158,11,0.25)' : 'none',
                                            transition: 'all 0.2s',
                                        }}>A</div>
                                        <div>
                                            <div style={{
                                                fontFamily: "'Barlow Condensed', sans-serif",
                                                fontSize: '15px', fontWeight: 800,
                                                color: aWon ? '#f59e0b' : 'var(--text)',
                                                letterSpacing: '0.05em',
                                            }}>TAKIM A</div>
                                            {aWon && <div style={{ ...LS, color: '#f59e0b', fontSize: '8px', marginTop: '1px' }}>GALİP ✓</div>}
                                            {isDraw && <div style={{ ...LS, fontSize: '8px', marginTop: '1px' }}>BERABERLİK</div>}
                                        </div>
                                    </div>

                                    {/* Score */}
                                    <div style={{ textAlign: 'center', minWidth: '130px' }}>
                                        <div style={{ ...LS, fontSize: '8px', marginBottom: '4px', opacity: 0.6 }}>{match.date}</div>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                                            <span style={{
                                                fontFamily: "'Barlow Condensed', sans-serif",
                                                fontSize: '52px', fontWeight: 900, lineHeight: 1,
                                                color: aWon ? '#f59e0b' : isDraw ? 'var(--text-2)' : 'var(--text-3)',
                                                textShadow: aWon ? '0 0 24px rgba(245,158,11,0.35)' : 'none',
                                                minWidth: '40px', textAlign: 'right',
                                            }}>{aScore}</span>
                                            <span style={{
                                                fontFamily: "'Barlow Condensed', sans-serif",
                                                fontSize: '20px', fontWeight: 700, color: 'var(--text-3)',
                                                padding: '0 4px', lineHeight: 1,
                                            }}>:</span>
                                            <span style={{
                                                fontFamily: "'Barlow Condensed', sans-serif",
                                                fontSize: '52px', fontWeight: 900, lineHeight: 1,
                                                color: bWon ? '#3b82f6' : isDraw ? 'var(--text-2)' : 'var(--text-3)',
                                                textShadow: bWon ? '0 0 24px rgba(59,130,246,0.35)' : 'none',
                                                minWidth: '40px', textAlign: 'left',
                                            }}>{bScore}</span>
                                        </div>
                                    </div>

                                    {/* Team B */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'flex-end' }}>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{
                                                fontFamily: "'Barlow Condensed', sans-serif",
                                                fontSize: '15px', fontWeight: 800,
                                                color: bWon ? '#3b82f6' : 'var(--text)',
                                                letterSpacing: '0.05em',
                                            }}>TAKIM B</div>
                                            {bWon && <div style={{ ...LS, color: '#3b82f6', fontSize: '8px', marginTop: '1px' }}>GALİP ✓</div>}
                                        </div>
                                        <div style={{
                                            width: '42px', height: '42px', borderRadius: '50%', flexShrink: 0,
                                            background: `rgba(59,130,246,${bWon ? '0.15' : '0.06'})`,
                                            border: `2px solid ${bWon ? '#3b82f6' : 'rgba(59,130,246,0.2)'}`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontFamily: "'Barlow Condensed', sans-serif",
                                            fontSize: '16px', fontWeight: 900, color: '#3b82f6',
                                            boxShadow: bWon ? '0 0 16px rgba(59,130,246,0.25)' : 'none',
                                            transition: 'all 0.2s',
                                        }}>B</div>
                                    </div>
                                </div>

                                {/* Bottom meta bar */}
                                <div style={{
                                    display: 'flex', alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '8px 20px 10px',
                                    borderTop: '1px solid var(--border)',
                                    background: 'rgba(8,12,20,0.3)',
                                    gap: '10px',
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                        {mvp && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                <span style={{ fontSize: '12px' }}>⭐</span>
                                                <span style={{ ...LS, fontSize: '8px' }}>MVP</span>
                                                <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '12px', fontWeight: 700, color: 'var(--text-2)' }}>{mvp}</span>
                                            </div>
                                        )}
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <span style={{ ...LS, fontSize: '8px' }}>{aScore + bScore} gol</span>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {(aWon || bWon) && (
                                            <button
                                                onClick={e => { e.stopPropagation(); setWinner(aWon ? 'Takım A' : 'Takım B') }}
                                                style={{
                                                    padding: '4px 12px', borderRadius: '6px', cursor: 'pointer',
                                                    background: 'rgba(245,158,11,0.08)', color: 'var(--gold)',
                                                    border: '1px solid rgba(245,158,11,0.2)',
                                                    fontFamily: "'Barlow Condensed', sans-serif",
                                                    fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em',
                                                    transition: 'all 0.15s',
                                                }}
                                            >🎉 Kutla</button>
                                        )}
                                        <motion.button
                                            onClick={e => { e.stopPropagation(); setExpanded(isOpen ? null : match.id) }}
                                            animate={{ rotate: isOpen ? 180 : 0 }}
                                            style={{
                                                background: 'none', border: 'none', cursor: 'pointer',
                                                color: 'var(--text-3)', fontSize: '16px', lineHeight: 1,
                                                padding: '2px 4px',
                                            }}
                                        >▾</motion.button>
                                    </div>
                                </div>

                                {/* Expanded detail */}
                                <AnimatePresence>
                                    {isOpen && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.22 }}
                                            style={{ overflow: 'hidden' }}
                                        >
                                            <div style={{
                                                padding: '16px 20px 20px',
                                                borderTop: '1px solid var(--border)',
                                                display: 'grid',
                                                gridTemplateColumns: '1fr 1fr',
                                                gap: '12px',
                                            }}>
                                                {/* Score bar */}
                                                <div style={{
                                                    background: 'rgba(8,12,20,0.5)',
                                                    border: '1px solid var(--border)',
                                                    borderRadius: '10px', padding: '14px',
                                                }}>
                                                    <div style={{ ...LS, marginBottom: '12px' }}>Gol Dağılımı</div>
                                                    <ScoreBar a={aScore} b={bScore} />
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px' }}>
                                                        <div style={{ textAlign: 'center' }}>
                                                            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '38px', fontWeight: 900, color: '#f59e0b', lineHeight: 1 }}>{aScore}</div>
                                                            <div style={{ ...LS, fontSize: '8px', color: '#f59e0b', marginTop: '2px' }}>TAKIM A</div>
                                                        </div>
                                                        <div style={{ ...LS, alignSelf: 'center', opacity: 0.4 }}>VS</div>
                                                        <div style={{ textAlign: 'center' }}>
                                                            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '38px', fontWeight: 900, color: '#3b82f6', lineHeight: 1 }}>{bScore}</div>
                                                            <div style={{ ...LS, fontSize: '8px', color: '#3b82f6', marginTop: '2px' }}>TAKIM B</div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Result + MVP */}
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                                    {/* Result */}
                                                    <div style={{
                                                        background: 'rgba(8,12,20,0.5)',
                                                        border: `1px solid ${isDraw ? 'var(--border)' : aWon ? 'rgba(245,158,11,0.2)' : 'rgba(59,130,246,0.2)'}`,
                                                        borderRadius: '10px', padding: '12px 14px',
                                                        display: 'flex', alignItems: 'center', gap: '10px',
                                                    }}>
                                                        <div style={{ fontSize: '24px' }}>{isDraw ? '🤝' : '🏆'}</div>
                                                        <div>
                                                            <div style={{ ...LS, marginBottom: '2px' }}>Sonuç</div>
                                                            <div style={{
                                                                fontFamily: "'Barlow Condensed', sans-serif",
                                                                fontSize: '17px', fontWeight: 900,
                                                                color: isDraw ? 'var(--text-2)' : aWon ? '#f59e0b' : '#3b82f6',
                                                                letterSpacing: '0.06em',
                                                            }}>
                                                                {isDraw ? 'BERABERLİK' : aWon ? 'TAKIM A KAZANDI' : 'TAKIM B KAZANDI'}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* MVP */}
                                                    {mvp && (
                                                        <div style={{
                                                            background: 'rgba(8,12,20,0.5)',
                                                            border: '1px solid rgba(245,158,11,0.15)',
                                                            borderRadius: '10px', padding: '12px 14px',
                                                            display: 'flex', alignItems: 'center', gap: '10px',
                                                        }}>
                                                            <div style={{ fontSize: '22px' }}>⭐</div>
                                                            <div>
                                                                <div style={{ ...LS, marginBottom: '2px' }}>Maçın Yıldızı (MVP)</div>
                                                                <div style={{
                                                                    fontFamily: "'Barlow Condensed', sans-serif",
                                                                    fontSize: '17px', fontWeight: 900,
                                                                    color: 'var(--gold)', letterSpacing: '0.04em',
                                                                }}>{mvp}</div>
                                                                {mvpMap[mvp] > 1 && (
                                                                    <div style={{ ...LS, fontSize: '8px', marginTop: '2px', color: '#f59e0b' }}>
                                                                        {'⭐'.repeat(Math.min(mvpMap[mvp], 5))} {mvpMap[mvp]}. kez MVP
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        )
                    })}
                </div>
            )}

            {/* Legend/summary footer */}
            {total >= 3 && topMvp && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    style={{
                        marginTop: '20px',
                        background: 'var(--bg2)',
                        border: '1px solid rgba(245,158,11,0.12)',
                        borderRadius: '12px',
                        padding: '14px 20px',
                        display: 'flex', alignItems: 'center', gap: '16px',
                        flexWrap: 'wrap',
                    }}
                >
                    <span style={{ fontSize: '20px' }}>👑</span>
                    <div>
                        <div style={LS}>Sezonun MVP'si</div>
                        <div style={{
                            fontFamily: "'Barlow Condensed', sans-serif",
                            fontSize: '20px', fontWeight: 900,
                            color: 'var(--gold)', letterSpacing: '0.04em',
                        }}>{topMvp[0]} <span style={{ fontSize: '13px', color: 'var(--text-3)', fontWeight: 600 }}>— {topMvp[1]} kez</span></div>
                    </div>
                </motion.div>
            )}
        </div>
    )
}