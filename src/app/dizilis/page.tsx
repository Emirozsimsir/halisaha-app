'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { Player, Formation } from '@/types'

export default function DizilisPage() {
    const [players, setPlayers] = useState<Player[]>([])
    const [formations, setFormations] = useState<Formation[]>([])
    const [dragging, setDragging] = useState<string | null>(null)

    useEffect(() => {
        supabase.from('players').select('*').then(({ data }) => setPlayers(data || []))
    }, [])

    const handleDrop = async (e: React.DragEvent, matchId = 'current') => {
        e.preventDefault()
        const playerId = dragging
        if (!playerId) return

        const rect = e.currentTarget.getBoundingClientRect()
        const x = ((e.clientX - rect.left) / rect.width) * 100
        const y = ((e.clientY - rect.top) / rect.height) * 100

        await supabase.from('formations').upsert({
            match_id: matchId,
            player_id: playerId,
            x_position: x,
            y_position: y
        }, { onConflict: 'match_id,player_id' })

        setFormations(prev => {
            const existing = prev.findIndex(f => f.player_id === playerId)
            const newF = { id: '', match_id: matchId, player_id: playerId, x_position: x, y_position: y }
            if (existing >= 0) { const n = [...prev]; n[existing] = newF; return n }
            return [...prev, newF]
        })
        setDragging(null)
    }

    return (
        <div className="min-h-screen p-4 max-w-7xl mx-auto">
            <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="font-['Orbitron'] text-3xl text-[#00ff88] font-black text-center mb-8">
                SAHa DİZİLİŞİ
            </motion.h1>

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Oyuncu Listesi */}
                <div className="glass rounded-xl p-4 border border-[#00ff8822] lg:w-48">
                    <h3 className="text-[#00ff88] font-bold mb-4 text-sm font-['Orbitron']">OYUNCULAR</h3>
                    <div className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-y-auto max-h-96">
                        {players.map(p => (
                            <div key={p.id} draggable onDragStart={() => setDragging(p.id)}
                                className="flex-shrink-0 glass border border-[#00ff8833] rounded-lg px-3 py-2 cursor-grab active:cursor-grabbing
                  hover:border-[#00ff88] transition-colors">
                                <p className="text-white text-xs font-bold whitespace-nowrap">{p.name}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Saha */}
                <div className="flex-1">
                    <div className="relative w-full rounded-2xl overflow-hidden"
                        style={{ paddingBottom: '65%', background: '#1a4a1a' }}
                        onDragOver={e => e.preventDefault()}
                        onDrop={handleDrop}>

                        {/* Saha çizgileri */}
                        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 65" preserveAspectRatio="none">
                            {/* Dış çizgi */}
                            <rect x="2" y="2" width="96" height="61" fill="none" stroke="#00ff88" strokeWidth="0.5" opacity="0.6" />
                            {/* Orta çizgi */}
                            <line x1="50" y1="2" x2="50" y2="63" stroke="#00ff88" strokeWidth="0.4" opacity="0.6" />
                            {/* Orta daire */}
                            <circle cx="50" cy="32.5" r="9" fill="none" stroke="#00ff88" strokeWidth="0.4" opacity="0.6" />
                            <circle cx="50" cy="32.5" r="0.5" fill="#00ff88" opacity="0.8" />
                            {/* Sol ceza alanı */}
                            <rect x="2" y="20" width="16" height="25" fill="none" stroke="#00ff88" strokeWidth="0.4" opacity="0.6" />
                            {/* Sağ ceza alanı */}
                            <rect x="82" y="20" width="16" height="25" fill="none" stroke="#00ff88" strokeWidth="0.4" opacity="0.6" />
                            {/* Sol kale */}
                            <rect x="2" y="27" width="5" height="11" fill="none" stroke="#00ff88" strokeWidth="0.4" opacity="0.6" />
                            {/* Sağ kale */}
                            <rect x="93" y="27" width="5" height="11" fill="none" stroke="#00ff88" strokeWidth="0.4" opacity="0.6" />
                        </svg>

                        {/* Konumlandırılmış oyuncular */}
                        {formations.map(f => {
                            const player = players.find(p => p.id === f.player_id)
                            if (!player) return null
                            return (
                                <motion.div key={f.id} initial={{ scale: 0 }} animate={{ scale: 1 }}
                                    draggable onDragStart={() => setDragging(f.player_id)}
                                    className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-grab"
                                    style={{ left: `${f.x_position}%`, top: `${f.y_position}%` }}>
                                    <div className="flex flex-col items-center">
                                        <div className="w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold"
                                            style={{ background: player.theme_color + '33', borderColor: player.theme_color, color: player.theme_color }}>
                                            {player.name.charAt(0)}
                                        </div>
                                        <span className="text-white text-[8px] font-bold mt-1 bg-black/60 px-1 rounded whitespace-nowrap">
                                            {player.name.split(' ')[0]}
                                        </span>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                </div>
            </div>
        </div>
    )
}