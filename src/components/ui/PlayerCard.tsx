'use client'
import { motion } from 'framer-motion'
import { Player } from '@/types'

interface Props {
    player: Player
    onClick?: () => void
}

const STATS = [
    { key: 'shot', label: 'ŞUT' },
    { key: 'pace', label: 'HIZ' },
    { key: 'pass', label: 'PAS' },
    { key: 'dri', label: 'DRI' },
    { key: 'def', label: 'DEF' },
    { key: 'fiz', label: 'FİZ' },
]

export default function PlayerCard({ player, onClick }: Props) {
    const avg = Math.round(
        (player.shot + player.pass + player.pace + player.dri + player.def + player.fiz) / 6
    )

    return (
        <motion.div
            whileHover={{ scale: 1.05, rotateY: 5 }}
            whileTap={{ scale: 0.97 }}
            onClick={onClick}
            className="relative cursor-pointer select-none"
            style={{ perspective: 1000 }}
        >
            {/* Glow for special players */}
            {player.is_special && (
                <div className="absolute inset-0 rounded-2xl neon-glow"
                    style={{ background: `${player.theme_color}22`, filter: 'blur(8px)', transform: 'scale(1.1)' }} />
            )}

            <div className="relative w-44 h-64 rounded-2xl overflow-hidden"
                style={{
                    background: `linear-gradient(135deg, ${player.theme_color}33, #0a0f1a, ${player.theme_color}22)`,
                    border: `1px solid ${player.theme_color}66`,
                    boxShadow: player.is_special ? `0 0 30px ${player.theme_color}88` : `0 0 10px ${player.theme_color}33`
                }}>

                {/* Rating */}
                <div className="absolute top-3 left-3">
                    <div className="font-['Orbitron'] text-2xl font-black" style={{ color: player.theme_color }}>{avg}</div>
                    <div className="text-xs text-gray-400 font-bold">OVR</div>
                </div>

                {/* Player Image */}
                <div className="flex justify-center mt-4">
                    {player.photo_url ? (
                        <img src={player.photo_url} alt={player.name}
                            className="w-24 h-24 rounded-full object-cover border-2"
                            style={{ borderColor: player.theme_color }} />
                    ) : (
                        <div className="w-24 h-24 rounded-full flex items-center justify-center text-4xl"
                            style={{ background: `${player.theme_color}22`, border: `2px solid ${player.theme_color}` }}>
                            ⚽
                        </div>
                    )}
                </div>

                {/* Name */}
                <div className="text-center mt-2 px-2">
                    <p className="font-['Orbitron'] text-xs font-bold text-white truncate tracking-widest uppercase">
                        {player.name}
                    </p>
                </div>

                {/* Divider */}
                <div className="mx-4 mt-2 h-px" style={{ background: `${player.theme_color}44` }} />

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-1 px-3 mt-2">
                    {STATS.map(s => (
                        <div key={s.key} className="text-center">
                            <div className="font-['Orbitron'] text-xs font-black" style={{ color: player.theme_color }}>
                                {player[s.key as keyof Player] as number}
                            </div>
                            <div className="text-[9px] text-gray-500 font-bold">{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Special badge */}
                {player.is_special && (
                    <div className="absolute top-2 right-2 text-sm">✨</div>
                )}
            </div>
        </motion.div>
    )
}