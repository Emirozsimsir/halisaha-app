'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'

export default function HakkimizdaPage() {
    const [about, setAbout] = useState<any>(null)

    useEffect(() => {
        supabase.from('about').select('*').single().then(({ data }) => setAbout(data))
    }, [])

    const cards = [
        { icon: '📍', label: 'Konum', value: about?.location },
        { icon: '💳', label: 'IBAN', value: about?.iban },
        { icon: '💰', label: 'Ücret', value: about?.price_info },
        { icon: '📝', label: 'Hakkımızda', value: about?.content },
    ]

    return (
        <div className="min-h-screen p-4 max-w-4xl mx-auto">
            <h1 className="font-['Orbitron'] text-3xl text-[#00ff88] font-black text-center mb-12">HAKKıMIZDA</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {cards.map((card, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.15 }}
                        className="glass rounded-2xl border border-[#00ff8833] p-6 hover:border-[#00ff8877] transition-all hover:scale-[1.02]">
                        <div className="text-4xl mb-3">{card.icon}</div>
                        <h3 className="font-['Orbitron'] text-[#00ff88] font-bold mb-2">{card.label}</h3>
                        <p className="text-gray-300">{card.value || '—'}</p>
                    </motion.div>
                ))}
            </div>
        </div>
    )
}