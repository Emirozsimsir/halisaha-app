'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { Player, Match } from '@/types'
import PlayerCard from '@/components/ui/PlayerCard'

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    let start = 0
    const step = Math.ceil(value / 40)
    const timer = setInterval(() => {
      start += step
      if (start >= value) { setDisplay(value); clearInterval(timer) }
      else setDisplay(start)
    }, 30)
    return () => clearInterval(timer)
  }, [value])
  return <span>{display}</span>
}

export default function Dashboard() {
  const [players, setPlayers] = useState<Player[]>([])
  const [lastMatch, setLastMatch] = useState<Match | null>(null)

  useEffect(() => {
    supabase.from('players').select('*').then(({ data }) => setPlayers(data || []))
    supabase.from('matches').select('*').order('date', { ascending: false }).limit(1)
      .then(({ data }) => setLastMatch(data?.[0] || null))
  }, [])

  const topScorer = players[0] // Gerçek uygulamada gol sayısına göre sıralanır

  return (
    <div className="min-h-screen px-4 py-8 max-w-7xl mx-auto">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12">
        <h1 className="font-['Orbitron'] text-4xl md:text-6xl font-black text-[#00ff88] mb-2">
          HALIsaha
        </h1>
        <p className="text-gray-400 text-lg">7v7 Futbol Platformu</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-12">
        {[
          { label: 'Toplam Oyuncu', value: players.length, icon: '👥' },
          { label: 'Toplam Maç', value: 24, icon: '⚽' },
          { label: 'Bu Haftanın Golü', value: 8, icon: '🎯' },
          { label: 'Asist', value: 5, icon: '🅰️' },
          { label: 'MVP Oy', value: 143, icon: '🏆' },
          { label: 'Aktif Oyuncu', value: 14, icon: '🟢' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass rounded-xl p-4 text-center border border-[#00ff8822] hover:border-[#00ff8866] transition-colors">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="font-['Orbitron'] text-2xl font-black text-[#00ff88]">
              <AnimatedNumber value={stat.value} />
            </div>
            <div className="text-xs text-gray-400 mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Son Maç */}
      {lastMatch && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="glass rounded-2xl p-6 mb-12 border border-[#00ff8822] text-center">
          <h2 className="font-['Orbitron'] text-[#00ff88] text-lg mb-4 font-bold">SON MAÇ</h2>
          <div className="flex items-center justify-center gap-8">
            <div>
              <p className="text-gray-400 text-sm mb-1">Takım A</p>
              <p className="font-['Orbitron'] text-5xl font-black text-white">{lastMatch.score_team_a}</p>
            </div>
            <div className="text-[#00ff88] font-['Orbitron'] text-2xl font-black">VS</div>
            <div>
              <p className="text-gray-400 text-sm mb-1">Takım B</p>
              <p className="font-['Orbitron'] text-5xl font-black text-white">{lastMatch.score_team_b}</p>
            </div>
          </div>
          {lastMatch.winner_team && (
            <p className="mt-4 text-[#00ff88] font-bold">🏆 Kazanan: {lastMatch.winner_team}</p>
          )}
        </motion.div>
      )}

      {/* Player Cards Slider */}
      <div>
        <h2 className="font-['Orbitron'] text-[#00ff88] text-xl font-bold mb-6">OYUNCULAR</h2>
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-6" style={{ width: 'max-content' }}>
            {players.map((player, i) => (
              <motion.div key={player.id} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}>
                <PlayerCard player={player} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}