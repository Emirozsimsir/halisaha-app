'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'

const labelStyle = {
    fontFamily: "'Barlow Condensed', sans-serif",
    fontSize: '11px', fontWeight: 700, letterSpacing: '0.18em',
    textTransform: 'uppercase' as const, color: 'var(--text-3)',
}

const inputStyle = {
    width: '100%', padding: '10px 14px', marginBottom: '10px',
    background: 'rgba(8,12,20,0.8)', border: '1px solid rgba(241,245,249,0.13)',
    borderRadius: '9px', color: '#f1f5f9', fontSize: '14px',
    fontFamily: "'Inter', sans-serif", outline: 'none',
}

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
        const { data } = await supabase.from('highlights').insert(form).select().single()
        if (data) setHighlights(prev => [data, ...prev])
        setForm({ title: '', description: '', video_url: '' })
        setAdding(false)
    }

    const getYouTubeId = (url: string) => {
        const m = url.match(/(?:v=|youtu\.be\/)([^&\n?#]+)/)
        return m ? m[1] : null
    }

    return (
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '24px' }}>
                <div style={labelStyle}>İçerik</div>
                <h1 style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '36px', fontWeight: 900, letterSpacing: '0.04em',
                    color: 'var(--text)', margin: '2px 0',
                }}>ÖZEL <span style={{ color: 'var(--gold)' }}>ANLAR</span></h1>
                <p style={{ color: 'var(--text-3)', fontSize: '13px', margin: 0 }}>
                    Unutulmaz maç anları ve komik kareler
                </p>
            </motion.div>

            {/* Add button */}
            <div style={{ marginBottom: '24px' }}>
                <button
                    onClick={() => setAdding(!adding)}
                    style={{
                        padding: '10px 22px', borderRadius: '9px', cursor: 'pointer', border: 'none',
                        background: adding ? 'rgba(241,245,249,0.08)' : 'var(--gold)',
                        color: adding ? 'var(--text-2)' : '#080c14',
                        fontFamily: "'Barlow Condensed', sans-serif",
                        fontSize: '14px', fontWeight: 800, letterSpacing: '0.08em',
                        outline: adding ? '1px solid var(--border-2)' : 'none',
                        transition: 'all 0.2s',
                    }}
                >{adding ? '✕ İptal' : '＋ An Ekle'}</button>
            </div>

            {/* Add form */}
            <AnimatePresence>
                {adding && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }}
                        style={{ overflow: 'hidden', marginBottom: '24px' }}
                    >
                        <div style={{
                            background: 'var(--bg2)', border: '1px solid rgba(245,158,11,0.2)',
                            borderRadius: '14px', padding: '24px', maxWidth: '520px',
                        }}>
                            <h3 style={{
                                fontFamily: "'Barlow Condensed', sans-serif",
                                fontSize: '18px', fontWeight: 800,
                                color: 'var(--gold)', marginBottom: '16px', letterSpacing: '0.06em',
                            }}>YENİ AN EKLE</h3>
                            <input
                                style={inputStyle} placeholder="Başlık"
                                value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
                            <textarea
                                rows={3}
                                style={{ ...inputStyle, resize: 'none' }}
                                placeholder="Açıklama"
                                value={form.description}
                                onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
                            <input
                                style={inputStyle} placeholder="YouTube URL (https://youtu.be/...)"
                                value={form.video_url} onChange={e => setForm(p => ({ ...p, video_url: e.target.value }))} />
                            <button onClick={submit} style={{
                                padding: '10px 24px', borderRadius: '8px', cursor: 'pointer', border: 'none',
                                background: 'var(--gold)', color: '#080c14',
                                fontFamily: "'Barlow Condensed', sans-serif",
                                fontSize: '15px', fontWeight: 800, letterSpacing: '0.08em',
                            }}>KAYDET</button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Grid */}
            {highlights.length === 0 ? (
                <div style={{
                    textAlign: 'center', padding: '80px 0',
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '18px', color: 'var(--text-3)',
                }}>Henüz özel an eklenmemiş</div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: '16px',
                }}>
                    {highlights.map((h, i) => (
                        <motion.div key={h.id}
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.08 }}
                            style={{
                                background: 'var(--bg2)', border: '1px solid var(--border)',
                                borderRadius: '14px', overflow: 'hidden',
                                transition: 'border-color 0.2s',
                            }}
                            className="hover:border-[var(--border-2)]"
                        >
                            {h.video_url && getYouTubeId(h.video_url) && (
                                <div style={{ aspectRatio: '16/9' }}>
                                    <iframe
                                        style={{ width: '100%', height: '100%', border: 'none' }}
                                        src={`https://www.youtube.com/embed/${getYouTubeId(h.video_url)}`}
                                        allowFullScreen
                                    />
                                </div>
                            )}
                            {(!h.video_url || !getYouTubeId(h.video_url)) && (
                                <div style={{
                                    aspectRatio: '16/9', background: 'rgba(8,12,20,0.6)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '40px',
                                }}>🎥</div>
                            )}
                            <div style={{ padding: '16px' }}>
                                <h3 style={{
                                    fontFamily: "'Barlow Condensed', sans-serif",
                                    fontSize: '17px', fontWeight: 800, letterSpacing: '0.04em',
                                    color: 'var(--text)', margin: '0 0 6px',
                                }}>{h.title}</h3>
                                {h.description && (
                                    <p style={{ color: 'var(--text-3)', fontSize: '13px', margin: 0, lineHeight: 1.5 }}>
                                        {h.description}
                                    </p>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    )
}