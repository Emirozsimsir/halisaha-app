'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Player } from '@/types'
import PlayerCard from './PlayerCard'

interface Props { players: Player[] }

export default function CardSlider({ players }: Props) {
    const [paused, setPaused] = useState(false)
    const [modal, setModal] = useState<Player | null>(null)

    if (!players.length) return (
        <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            height: '200px', color: 'var(--text-3)',
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: '16px', letterSpacing: '0.1em',
        }}>
            Henüz oyuncu eklenmedi
        </div>
    )

    const tripled = [...players, ...players, ...players]

    return (
        <>
            {/* Slider */}
            <div
                style={{
                    overflow: 'hidden',
                    maskImage: 'linear-gradient(90deg, transparent, black 7%, black 93%, transparent)',
                    WebkitMaskImage: 'linear-gradient(90deg, transparent, black 7%, black 93%, transparent)',
                }}
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
            >
                <motion.div
                    className={paused ? '[animation-play-state:paused]' : ''}
                    style={{ display: 'flex', gap: '24px', width: 'max-content' }}
                    animate={{ x: ['0%', `-${100 / 3}%`] }}
                    transition={{ duration: 45, repeat: Infinity, ease: 'linear', repeatType: 'loop' }}
                >
                    {tripled.map((player, i) => (
                        <motion.div
                            key={`${player.id}-${i}`}
                            whileHover={{ scale: 1.04, zIndex: 20 }}
                            style={{ flexShrink: 0, position: 'relative' }}
                            onClick={() => setModal(player)}
                        >
                            <PlayerCard player={player} size="md" />
                        </motion.div>
                    ))}
                </motion.div>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {modal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setModal(null)}
                        style={{
                            position: 'fixed', inset: 0, zIndex: 100,
                            background: 'rgba(8,12,20,0.9)',
                            backdropFilter: 'blur(12px)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.5, rotateY: -90, opacity: 0 }}
                            animate={{ scale: 1, rotateY: 0, opacity: 1 }}
                            exit={{ scale: 0.5, opacity: 0 }}
                            transition={{ type: 'spring', bounce: 0.28, duration: 0.6 }}
                            onClick={e => e.stopPropagation()}
                        >
                            <PlayerCard player={modal} size="lg" />
                        </motion.div>

                        {/* Close */}
                        <motion.button
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 }}
                            onClick={() => setModal(null)}
                            style={{
                                position: 'absolute', top: '24px', right: '24px',
                                width: '40px', height: '40px', borderRadius: '50%',
                                background: 'rgba(241,245,249,0.08)',
                                border: '1px solid rgba(241,245,249,0.15)',
                                color: 'var(--text-2)', fontSize: '18px',
                                cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'all 0.15s',
                            }}
                        >✕</motion.button>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}