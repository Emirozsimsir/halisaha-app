'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Player } from '@/types'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'

export default function AdminPage() {
    const [players, setPlayers] = useState<Player[]>([])
    const [user, setUser] = useState<any>(null)
    const [form, setForm] = useState({ name: '', shot: 70, pass: 70, pace: 70, dri: 70, def: 70, fiz: 70, theme_color: '#00ff88', is_special: false })
    const router = useRouter()

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            if (!data.user) router.push('/admin/login')
            setUser(data.user)
        })
        supabase.from('players').select('*').then(({ data }) => setPlayers(data || []))
    }, [])

    const addPlayer = async () => {
        if (!form.name) return
        const { data } = await supabase.from('players').insert(form).select().single()
        if (data) setPlayers(p => [...p, data])
        setForm({ name: '', shot: 70, pass: 70, pace: 70, dri: 70, def: 70, fiz: 70, theme_color: '#00ff88', is_special: false })
    }

    const deletePlayer = async (id: string) => {
        await supabase.from('players').delete().eq('id', id)
        setPlayers(p => p.filter(x => x.id !== id))
    }

    const logout = async () => {
        await supabase.auth.signOut()
        router.push('/')
    }

    const statFields = ['shot', 'pass', 'pace', 'dri', 'def', 'fiz'] as const

    return (
        <div className="min-h-screen p-4 max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <h1 className="font-['Orbitron'] text-3xl text-[#00ff88] font-black">ADMiN PANEL</h1>
                <button onClick={logout} className="px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/40 rounded-lg font-bold hover:bg-red-500/30 transition-colors">
                    Çıkış
                </button>
            </div>

            {/* Add Player Form */}
            <div className="glass rounded-2xl border border-[#00ff8833] p-6 mb-8">
                <h2 className="font-['Orbitron'] text-[#00ff88] font-bold mb-4">OYUNCU EKLE</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                    <input placeholder="İsim" className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-[#00ff88] outline-none col-span-full md:col-span-1"
                        value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                    {statFields.map(stat => (
                        <div key={stat}>
                            <label className="text-gray-400 text-xs uppercase block mb-1">{stat}</label>
                            <input type="number" min={0} max={99}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-[#00ff88] outline-none"
                                value={form[stat]} onChange={e => setForm(p => ({ ...p, [stat]: Number(e.target.value) }))} />
                        </div>
                    ))}
                    <div>
                        <label className="text-gray-400 text-xs block mb-1">Kart Rengi</label>
                        <input type="color" className="w-full h-10 rounded-lg cursor-pointer bg-transparent border border-white/10"
                            value={form.theme_color} onChange={e => setForm(p => ({ ...p, theme_color: e.target.value }))} />
                    </div>
                    <div className="flex items-end">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={form.is_special} onChange={e => setForm(p => ({ ...p, is_special: e.target.checked }))} />
                            <span className="text-gray-300 text-sm">✨ Özel Oyuncu</span>
                        </label>
                    </div>
                </div>
                <button onClick={addPlayer}
                    className="px-6 py-2 bg-[#00ff88] text-black font-bold rounded-xl hover:bg-[#00cc66] transition-colors">
                    + Oyuncu Ekle
                </button>
            </div>

            {/* Players List */}
            <div className="glass rounded-2xl border border-[#00ff8822] p-6">
                <h2 className="font-['Orbitron'] text-[#00ff88] font-bold mb-4">OYUNCULAR ({players.length})</h2>
                <div className="flex flex-col gap-2">
                    {players.map(p => (
                        <div key={p.id} className="flex items-center justify-between glass rounded-lg px-4 py-3 border border-white/5">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
                                    style={{ background: p.theme_color + '33', color: p.theme_color, border: `1px solid ${p.theme_color}66` }}>
                                    {p.name.charAt(0)}
                                </div>
                                <span className="text-white font-semibold">{p.name}</span>
                                {p.is_special && <span className="text-xs">✨</span>}
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="hidden md:flex gap-3 text-xs text-gray-400">
                                    <span>ŞUT:{p.shot}</span><span>PAS:{p.pass}</span><span>HIZ:{p.pace}</span>
                                    <span>DRI:{p.dri}</span><span>DEF:{p.def}</span><span>FİZ:{p.fiz}</span>
                                </div>
                                <button onClick={() => deletePlayer(p.id)}
                                    className="text-red-400 hover:text-red-300 transition-colors font-bold px-2">✕</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}