'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { Player, Match } from '@/types'
import CardSlider from '@/components/ui/CardSlider'

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    let cur = 0
    const step = Math.max(1, Math.ceil(value / 40))
    const timer = setInterval(() => {
      cur += step
      if (cur >= value) { setDisplay(value); clearInterval(timer) }
      else setDisplay(cur)
    }, 28)
    return () => clearInterval(timer)
  }, [value])
  return <span>{display}</span>
}

const labelStyle = {
  fontFamily: "'Barlow Condensed', sans-serif",
  fontSize: '11px', fontWeight: 700, letterSpacing: '0.18em',
  textTransform: 'uppercase' as const, color: 'var(--text-3)',
}

export default function Dashboard() {
  const [players, setPlayers] = useState<Player[]>([])
  const [lastMatch, setLastMatch] = useState<Match | null>(null)

  useEffect(() => {
    supabase.from('players').select('*').then(({ data }) => setPlayers(data || []))
    supabase.from('matches').select('*').order('date', { ascending: false }).limit(1)
      .then(({ data }) => setLastMatch(data?.[0] || null))
  }, [])

  const stats = [
    { label: 'Toplam Oyuncu', value: players.length, icon: '👥' },
    { label: 'Toplam Maç', value: 24, icon: '⚽' },
    { label: 'Bu Hafta Gol', value: 8, icon: '🎯' },
    { label: 'Asist', value: 5, icon: '🔄' },
    { label: 'MVP Oy', value: 143, icon: '🏆' },
    { label: 'Aktif Oyuncu', value: 14, icon: '✦' },
  ]

  return (
    <div style={{ maxWidth: '1300px', margin: '0 auto' }}>

      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: '32px' }}
      >
        <div style={labelStyle}>Hoşgeldin</div>
        <h1 style={{
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: '52px', fontWeight: 900, lineHeight: 1, margin: '6px 0 8px',
          letterSpacing: '0.04em', color: 'var(--text)',
        }}>
          HALI<span style={{ color: 'var(--gold)' }}>SAHA</span>
        </h1>
        <p style={{ color: 'var(--text-3)', fontSize: '15px', margin: 0 }}>
          7v7 Futbol Platformu — Kadro, Diziliş, İstatistik
        </p>
      </motion.div>

      {/* Stats grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
        gap: '10px', marginBottom: '32px',
      }}>
        {stats.map((s, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            style={{
              background: 'var(--bg2)', border: '1px solid var(--border)',
              borderRadius: '12px', padding: '18px 16px', textAlign: 'center',
              transition: 'border-color 0.2s',
            }}
            className="hover:border-[var(--border-2)]"
          >
            <div style={{ fontSize: '22px', marginBottom: '6px' }}>{s.icon}</div>
            <div style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontSize: '32px', fontWeight: 900, lineHeight: 1,
              color: 'var(--gold)',
            }}>
              <AnimatedNumber value={s.value} />
            </div>
            <div style={{
              fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em',
              color: 'var(--text-3)', marginTop: '4px',
              fontFamily: "'Barlow Condensed', sans-serif",
            }}>{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Son maç */}
      {lastMatch && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          style={{
            background: 'var(--bg2)', border: '1px solid var(--border)',
            borderRadius: '16px', padding: '28px', marginBottom: '32px', textAlign: 'center',
          }}
        >
          <div style={{ ...labelStyle, marginBottom: '16px' }}>Son Maç</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '32px' }}>
            <div>
              <p style={{ ...labelStyle, marginBottom: '6px' }}>Takım A</p>
              <p style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontSize: '72px', fontWeight: 900, lineHeight: 1, margin: 0,
                color: (lastMatch.score_team_a ?? 0) > (lastMatch.score_team_b ?? 0) ? 'var(--gold)' : 'var(--text)',
              }}>{lastMatch.score_team_a}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
              <span style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontSize: '22px', fontWeight: 900, color: 'var(--text-3)',
              }}>VS</span>
              <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>{lastMatch.date}</span>
            </div>
            <div>
              <p style={{ ...labelStyle, marginBottom: '6px' }}>Takım B</p>
              <p style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontSize: '72px', fontWeight: 900, lineHeight: 1, margin: 0,
                color: (lastMatch.score_team_b ?? 0) > (lastMatch.score_team_a ?? 0) ? 'var(--blue)' : 'var(--text)',
              }}>{lastMatch.score_team_b}</p>
            </div>
          </div>
          {lastMatch.winner_team && (
            <div style={{
              marginTop: '16px', display: 'inline-block',
              padding: '6px 18px', borderRadius: '6px',
              background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)',
              fontFamily: "'Barlow Condensed', sans-serif",
              fontSize: '14px', fontWeight: 700, letterSpacing: '0.08em',
              color: 'var(--gold)',
            }}>🏆 {lastMatch.winner_team} Kazandı</div>
          )}
        </motion.div>
      )}

      {/* Player slider */}
      <div>
        <div style={{ marginBottom: '16px' }}>
          <div style={labelStyle}>Tüm Oyuncular</div>
          <h2 style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: '26px', fontWeight: 800, margin: '2px 0',
            color: 'var(--text)', letterSpacing: '0.04em',
          }}>OYUNCU <span style={{ color: 'var(--gold)' }}>KARTLARI</span></h2>
        </div>
        <CardSlider players={players} />
      </div>
    </div>
  )
}