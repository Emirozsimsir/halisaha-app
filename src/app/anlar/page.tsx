'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'

export default function AnlarPage() {
    const [highlights, setHighlights] = useState<any[]>([])
    const [form, setForm] = useState({ title: '', description: '', video_url: '' })
    const [adding, setAdding] = useState(false)

    useEffect(() => {
        supabase.from('highlights').select('*').order('created_at', { ascending: false })
            .then(({ data }) => setHighlights(data || []))
    }, [])

    const submit = async () => {
        if (!form.title) return
        await supabase.from('highlights').insert(form)
        setHighlights(prev => [{ ...form, id: Date.now() }, ...prev])
        setForm({ title: '', description: '', video_url: '' })
        setAdding(false)
    }

    const getYouTubeId = (url: string) => {
        const match = url.match(/(?:v=|youtu\.be\/)([^&\n?#]+)/)
        return match ? match[1] : null
    }

    return (
        <div className="min-h-screen p-4 max-w-6xl mx-auto">
            <h1 className="font-['Orbitron'] text-3xl text-[#00ff88] font-black text-center mb-8">ÖZEL ANLAR 🎥</h1>

            <div className="text-center mb-8">
                <button onClick={() => setAdding(!adding)}
                    className="px-6 py-2 bg-[#00ff88] text-black font-bold rounded-xl hover:bg-[#00cc66] transition-colors">
                    + An Ekle
                </button>
            </div>

            {adding && (
                <div className="glass rounded-xl border border-[#00ff8844] p-6 mb-8 max-w-xl mx-auto">
                    <input className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white mb-3 focus:border-[#00ff88] outline-none"
                        placeholder="Başlık" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
                    <textarea className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white mb-3 focus:border-[#00ff88] outline-none"
                        placeholder="Açıklama" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
                    <input className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white mb-4 focus:border-[#00ff88] outline-none"
                        placeholder="YouTube URL" value={form.video_url} onChange={e => setForm(p => ({ ...p, video_url: e.target.value }))} />
                    <button onClick={submit} className="w-full py-2 bg-[#00ff88] text-black font-bold rounded-lg">Kaydet</button>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {highlights.map((h, i) => (
                    <motion.div key={h.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass rounded-xl border border-[#00ff8822] overflow-hidden hover:border-[#00ff8866] transition-colors">
                        {h.video_url && getYouTubeId(h.video_url) && (
                            <div className="aspect-video">
                                <iframe className="w-full h-full"
                                    src={`https://www.youtube.com/embed/${getYouTubeId(h.video_url)}`}
                                    allowFullScreen />
                            </div>
                        )}
                        <div className="p-4">
                            <h3 className="font-['Orbitron'] text-[#00ff88] font-bold mb-1">{h.title}</h3>
                            <p className="text-gray-400 text-sm">{h.description}</p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    )
}