'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { Match } from '@/types'

export default function MaclarPage() {
    const [matches, setMatches] = useState<Match[]>([])
    const [winner, setWinner] = useState<string | null>(null)

    useEffect(() => {
        supabase.from('matches').select('*').order('date', { ascending: false })
            .then(({ data }) => setMatches(data || []))
    }, [])

    const celebrateWinner = (team: string) => {
        setWinner(team)
        setTimeout(() => setWinner(null), 4000)
    }

    return (
        <div className="min-h-screen p-4 max-w-4xl mx-auto">
            <h1 className="font-['Orbitron'] text-3xl text-[#00ff88] font-black text-center mb-8">MAÇ SONUÇLARI</h1>

            {/* Winner Celebration */}
            <AnimatePresence>
                {winner && (
                    <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
                        <div className="glass border-2 border-[#00ff88] rounded-3xl p-12 text-center neon-glow">
                            <div className="text-8xl mb-4">🏆</div>
                            <div className="font-['Orbitron'] text-4xl font-black text-[#00ff88]">{winner}</div>
                            <div className="text-xl text-white mt-2">KAZANDI!</div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="flex flex-col gap-4">
                {matches.map((match, i) => (
                    <motion.div key={match.id} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass rounded-xl border border-[#00ff8822] p-6 hover:border-[#00ff8866] transition-colors">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-400 text-xs mb-2">{match.date}</p>
                                <div className="flex items-center gap-6">
                                    <div className="text-center">
                                        <p className="text-gray-400 text-sm">Takım A</p>
                                        <p className="font-['Orbitron'] text-4xl font-black text-white">{match.score_team_a}</p>
                                    </div>
                                    <span className="text-[#00ff88] font-['Orbitron'] text-xl font-black">—</span>
                                    <div className="text-center">
                                        <p className="text-gray-400 text-sm">Takım B</p>
                                        <p className="font-['Orbitron'] text-4xl font-black text-white">{match.score_team_b}</p>
                                    </div>
                                </div>
                                {match.winner_team && (
                                    <p className="text-[#00ff88] font-bold text-sm mt-2">🏆 {match.winner_team} Kazandı</p>
                                )}
                            </div>
                            <button onClick={() => celebrateWinner(match.winner_team || 'Takım A')}
                                className="px-4 py-2 rounded-lg font-bold text-sm transition-colors"
                                style={{ background: '#00ff8822', color: '#00ff88', border: '1px solid #00ff8844' }}>
                                🎉 Kutla
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    )
}