'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { Player } from '@/types'

export default function KadroPage() {
    const [players, setPlayers] = useState<Player[]>([])
    const [teamA, setTeamA] = useState<Player[]>([])
    const [teamB, setTeamB] = useState<Player[]>([])
    const [dragging, setDragging] = useState<{ player: Player; from: string } | null>(null)

    useEffect(() => {
        supabase.from('players').select('*').then(({ data }) => setPlayers(data || []))
    }, [])

    const handleDrop = (target: 'pool' | 'A' | 'B') => {
        if (!dragging) return
        const { player, from } = dragging

        if (from === target) return
        if (target === 'A' && teamA.length >= 7) return
        if (target === 'B' && teamB.length >= 7) return

        // Remove from source
        if (from === 'pool') setPlayers(p => p.filter(x => x.id !== player.id))
        else if (from === 'A') setTeamA(p => p.filter(x => x.id !== player.id))
        else if (from === 'B') setTeamB(p => p.filter(x => x.id !== player.id))

        // Add to target
        if (target === 'pool') setPlayers(p => [...p, player])
        else if (target === 'A') setTeamA(p => [...p, player])
        else if (target === 'B') setTeamB(p => [...p, player])

        setDragging(null)
    }

    const saveSquad = async () => {
        const match_id = crypto.randomUUID()
        await supabase.from('matches').insert({ id: match_id, date: new Date().toISOString().split('T')[0] })
        const squads = [
            ...teamA.map(p => ({ match_id, player_id: p.id, team: 'A' })),
            ...teamB.map(p => ({ match_id, player_id: p.id, team: 'B' })),
        ]
        await supabase.from('match_squads').insert(squads)
        alert('Kadro kaydedildi!')
    }

    const PlayerChip = ({ player, from }: { player: Player; from: string }) => (
        <div draggable onDragStart={() => setDragging({ player, from })}
            className="glass border rounded-lg px-3 py-2 cursor-grab active:scale-95 transition-transform flex items-center gap-2"
            style={{ borderColor: player.theme_color + '66' }}>
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                style={{ background: player.theme_color + '33', color: player.theme_color }}>
                {player.name.charAt(0)}
            </div>
            <span className="text-white text-sm font-semibold">{player.name}</span>
        </div>
    )

    const DropZone = ({ label, team, players: list, color }: any) => (
        <div className="flex-1 glass rounded-xl border p-4 min-h-64"
            style={{ borderColor: color + '44' }}
            onDragOver={e => e.preventDefault()}
            onDrop={() => handleDrop(team)}>
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-['Orbitron'] font-bold" style={{ color }}>{label}</h3>
                <span className="text-gray-400 text-sm">{list.length}/7</span>
            </div>
            <div className="flex flex-col gap-2">
                {list.map((p: Player) => <PlayerChip key={p.id} player={p} from={team} />)}
            </div>
            {list.length === 0 && (
                <div className="border-2 border-dashed rounded-lg p-8 text-center text-gray-600 text-sm mt-2"
                    style={{ borderColor: color + '33' }}>
                    Oyuncuları buraya sürükle
                </div>
            )}
        </div>
    )

    return (
        <div className="min-h-screen p-4 max-w-7xl mx-auto">
            <h1 className="font-['Orbitron'] text-3xl text-[#00ff88] font-black text-center mb-8">KADRO OLUŞTUR</h1>

            <div className="flex flex-col lg:flex-row gap-4 mb-6">
                <DropZone label="TAKIM A" team="A" players={teamA} color="#00ff88" />
                <DropZone label="HAVUZ" team="pool" players={players} color="#00d4ff" />
                <DropZone label="TAKIM B" team="B" players={teamB} color="#ff6b35" />
            </div>

            <div className="text-center">
                <button onClick={saveSquad}
                    className="px-8 py-3 bg-[#00ff88] text-black font-['Orbitron'] font-black rounded-xl hover:bg-[#00cc66] transition-colors">
                    💾 KADROYU KAYDET
                </button>
            </div>
        </div>
    )
}