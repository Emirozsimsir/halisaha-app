'use client'
import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { Player } from '@/types'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import PlayerCard from '@/components/ui/PlayerCard'

/* ─── types ─── */
interface CardTemplate { id: string; name: string; image_url: string; created_at: string }

/* ─── constants ─── */
const EMPTY_FORM = {
    name: '', position: 'MID' as Player['position'],
    shot: 70, pass: 70, pace: 70, dri: 70, def: 70, fiz: 70,
    theme_color: '#f59e0b', is_special: false,
    photo_url: '',
    card_template_id: '',
    card_template_url: '',
    effect_type: 'none',
}

const statFields = [
    { key: 'shot' as const, label: 'Şut', emoji: '🎯' },
    { key: 'pass' as const, label: 'Pas', emoji: '🔄' },
    { key: 'pace' as const, label: 'Hız', emoji: '⚡' },
    { key: 'dri' as const, label: 'Dribling', emoji: '🕹️' },
    { key: 'def' as const, label: 'Defans', emoji: '🛡️' },
    { key: 'fiz' as const, label: 'Fizik', emoji: '💪' },
]

function statColor(v: number) {
    if (v >= 85) return '#f59e0b'
    if (v >= 70) return '#3b82f6'
    return '#ef4444'
}

const TAB_STYLE = (active: boolean) => ({
    padding: '8px 20px', borderRadius: '8px', cursor: 'pointer', border: 'none',
    fontFamily: "'Barlow Condensed', sans-serif",
    fontSize: '14px', fontWeight: 700, letterSpacing: '0.08em',
    textTransform: 'uppercase' as const,
    background: active ? 'var(--gold)' : 'rgba(241,245,249,0.05)',
    color: active ? '#080c14' : 'var(--text-3)',
    outline: active ? 'none' : '1px solid var(--border-2)',
    transition: 'all 0.2s',
})

/* ════════════════════════════════════ */
export default function AdminPage() {

    /* auth */
    const [authChecked, setAuthChecked] = useState(false)
    const router = useRouter()

    /* tabs */
    const [tab, setTab] = useState<'players' | 'cards' | 'matches' | 'moments' | 'about'>('players')

    /* players */
    const [players, setPlayers] = useState<Player[]>([])
    const [form, setForm] = useState(EMPTY_FORM)
    const [editingId, setEditing] = useState<string | null>(null)
    const [uploading, setUp] = useState(false)
    const [saving, setSaving] = useState(false)
    const [preview, setPreview] = useState('')
    const fileRef = useRef<HTMLInputElement>(null)

    /* card templates */
    const [cardTemplates, setCardTemplates] = useState<CardTemplate[]>([])
    const [cardName, setCardName] = useState('')
    const [cardUploading, setCardUploading] = useState(false)
    const [cardSaving, setCardSaving] = useState(false)
    const [cardPreviewUrl, setCardPreviewUrl] = useState('')
    const cardFileRef = useRef<HTMLInputElement>(null)
    const cardFileObj = useRef<File | null>(null)

    /* matches */
    const [matches, setMatches] = useState<any[]>([])
    const [matchForm, setMatchForm] = useState({ score_team_a: 0, score_team_b: 0, mvp: '', match_id: '' })

    /* moments */
    const [moments, setMoments] = useState<any[]>([])
    const [momentForm, setMForm] = useState({ title: '', description: '', video_url: '' })

    /* about */
    const [about, setAbout] = useState({ location: '', iban: '', price_info: '', content: '' })

    /* ── init ── */
    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            if (!data.user) router.push('/admin/login')
            else { setAuthChecked(true); loadAll() }
        })
    }, [])

    const loadAll = async () => {
        const [p, a, m, mo, ct] = await Promise.all([
            supabase.from('players').select('*').order('created_at', { ascending: false }),
            supabase.from('about').select('*').single(),
            supabase.from('matches').select('*').order('date', { ascending: false }),
            supabase.from('highlights').select('*').order('created_at', { ascending: false }),
            supabase.from('card_templates').select('*').order('created_at', { ascending: false }),
        ])
        if (p.data) setPlayers(p.data)
        if (a.data) setAbout(a.data)
        if (m.data) setMatches(m.data)
        if (mo.data) setMoments(mo.data)
        if (ct.data) setCardTemplates(ct.data)
    }

    /* ── player photo ── */
    const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]; if (!file) return
        setPreview(URL.createObjectURL(file))
        setUp(true)
        try {
            const ext = file.name.split('.').pop()
            const path = `player_${Date.now()}.${ext}`
            const { data, error } = await supabase.storage.from('player-photos').upload(path, file, { upsert: true })
            if (error) throw error
            const { data: { publicUrl } } = supabase.storage.from('player-photos').getPublicUrl(data.path)
            setForm(p => ({ ...p, photo_url: publicUrl }))
        } catch (err: any) {
            console.error('Upload error:', err)
            alert(`Hata: ${err?.message || JSON.stringify(err)}`)
        }
        finally { setUp(false) }
    }

    /* ── save player ── */
    const save = async () => {
        if (!form.name.trim()) return
        setSaving(true)
        try {
            const payload: any = {
                name: form.name, position: form.position,
                shot: form.shot, pass: form.pass, pace: form.pace,
                dri: form.dri, def: form.def, fiz: form.fiz,
                theme_color: form.theme_color, is_special: form.is_special,
                photo_url: form.photo_url || null,
                effect_type: form.effect_type || 'none',
            }
            // card template kolonları tabloda varsa ekle, yoksa hata vermesin
            if (form.card_template_id) payload.card_template_id = form.card_template_id
            if (form.card_template_url) payload.card_template_url = form.card_template_url

            if (editingId) {
                const { data, error } = await supabase.from('players').update(payload).eq('id', editingId).select().single()
                if (error) throw error
                if (data) setPlayers(prev => prev.map(p => p.id === editingId ? data : p))
                setEditing(null)
            } else {
                const { data, error } = await supabase.from('players').insert(payload).select().single()
                if (error) throw error
                if (data) setPlayers(prev => [data, ...prev])
            }
            setForm(EMPTY_FORM); setPreview('')
        } catch (err: any) {
            console.error('Save error:', err)
            alert(`Kayıt hatası: ${err?.message || JSON.stringify(err)}`)
        } finally { setSaving(false) }
    }

    const edit = (p: Player) => {
        setForm({
            name: p.name, position: p.position,
            shot: p.shot, pass: p.pass, pace: p.pace,
            dri: p.dri, def: p.def, fiz: p.fiz,
            theme_color: p.theme_color, is_special: p.is_special,
            photo_url: p.photo_url || '',
            card_template_id: (p as any).card_template_id || '',
            card_template_url: (p as any).card_template_url || '',
            effect_type: (p as any).effect_type || 'none',
        })
        setPreview(p.photo_url || '')
        setEditing(p.id)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const del = async (id: string) => {
        if (!confirm('Bu oyuncuyu sil?')) return
        await supabase.from('players').delete().eq('id', id)
        setPlayers(prev => prev.filter(p => p.id !== id))
    }

    /* ── card template upload ── */
    const handleCardFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]; if (!file) return
        cardFileObj.current = file
        setCardPreviewUrl(URL.createObjectURL(file))
    }

    const saveCardTemplate = async () => {
        if (!cardName.trim()) return alert('Kart adı gir')
        if (!cardFileObj.current) return alert('PNG dosyası seç')
        setCardSaving(true)
        try {
            const file = cardFileObj.current
            const path = `card_${Date.now()}.png`
            const { data: storageData, error } = await supabase.storage
                .from('card-templates')
                .upload(path, file, { upsert: true, contentType: 'image/png' })
            if (error) throw error
            const { data: { publicUrl } } = supabase.storage.from('card-templates').getPublicUrl(storageData.path)
            const { data: row } = await supabase.from('card_templates')
                .insert({ name: cardName.trim(), image_url: publicUrl })
                .select().single()
            if (row) setCardTemplates(prev => [row, ...prev])
            setCardName(''); setCardPreviewUrl(''); cardFileObj.current = null
            if (cardFileRef.current) cardFileRef.current.value = ''
        } catch (err: any) {
            alert(`Hata: ${err.message}`)
        } finally { setCardSaving(false) }
    }

    const delCard = async (id: string) => {
        if (!confirm('Bu kart şablonunu sil?')) return
        await supabase.from('card_templates').delete().eq('id', id)
        setCardTemplates(prev => prev.filter(c => c.id !== id))
    }

    /* ── matches / moments / about ── */
    const saveMatch = async () => {
        if (!matchForm.match_id) return
        const winner = matchForm.score_team_a > matchForm.score_team_b ? 'Takım A'
            : matchForm.score_team_b > matchForm.score_team_a ? 'Takım B' : 'Beraberlik'
        await supabase.from('matches').update({
            score_team_a: matchForm.score_team_a,
            score_team_b: matchForm.score_team_b,
            winner_team: winner, mvp: matchForm.mvp,
        }).eq('id', matchForm.match_id)
        loadAll(); alert('Kaydedildi!')
    }

    const saveMoment = async () => {
        if (!momentForm.title) return
        const { data } = await supabase.from('highlights').insert(momentForm).select().single()
        if (data) setMoments(prev => [data, ...prev])
        setMForm({ title: '', description: '', video_url: '' })
    }

    const delMoment = async (id: string) => {
        await supabase.from('highlights').delete().eq('id', id)
        setMoments(prev => prev.filter(m => m.id !== id))
    }

    const saveAbout = async () => {
        await supabase.from('about').upsert(about); alert('Güncellendi!')
    }

    const logout = async () => { await supabase.auth.signOut(); router.push('/') }

    if (!authChecked) return null

    /* ─── styles ─── */
    const panel: React.CSSProperties = {
        background: 'var(--bg2)', border: '1px solid var(--border)',
        borderRadius: '14px', padding: '24px',
    }
    const inputStyle: React.CSSProperties = {
        width: '100%', padding: '9px 13px',
        background: 'rgba(8,12,20,0.8)', border: '1px solid var(--border-2)',
        borderRadius: '8px', color: 'var(--text)', fontSize: '14px',
        fontFamily: "'Inter', sans-serif", outline: 'none',
        boxSizing: 'border-box',
    }
    const labelStyle: React.CSSProperties = {
        fontFamily: "'Barlow Condensed', sans-serif",
        fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em',
        textTransform: 'uppercase', color: 'var(--text-3)',
        display: 'block', marginBottom: '6px',
    }

    /* selected card template for preview */
    const selectedCard = cardTemplates.find(c => c.id === form.card_template_id)

    /* ════════════════════════════════════ RENDER */
    return (
        <div style={{ minHeight: '100vh', maxWidth: '1200px', margin: '0 auto', padding: '0 0 80px' }}>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
                <div>
                    <div style={{ ...labelStyle, marginBottom: '4px' }}>Yönetim Paneli</div>
                    <h1 style={{
                        fontFamily: "'Barlow Condensed', sans-serif",
                        fontSize: '36px', fontWeight: 900,
                        color: 'var(--text)', letterSpacing: '0.04em', margin: 0,
                    }}>ADMİN <span style={{ color: 'var(--gold)' }}>PANELİ</span></h1>
                </div>
                <button onClick={logout} style={{
                    padding: '9px 18px', borderRadius: '8px', cursor: 'pointer',
                    background: 'rgba(239,68,68,0.1)', color: '#ef4444',
                    border: '1px solid rgba(239,68,68,0.25)',
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '14px', fontWeight: 700, letterSpacing: '0.08em',
                }}>🚪 Çıkış</button>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '28px', flexWrap: 'wrap' }}>
                {(['players', 'cards', 'matches', 'moments', 'about'] as const).map(t => (
                    <button key={t} onClick={() => setTab(t)} style={TAB_STYLE(tab === t)}>
                        {t === 'players' ? '👤 Oyuncular'
                            : t === 'cards' ? '🃏 Kart Şablonları'
                                : t === 'matches' ? '⚽ Maç Sonucu'
                                    : t === 'moments' ? '🎥 Özel Anlar'
                                        : 'ℹ️ Hakkımızda'}
                    </button>
                ))}
            </div>

            {/* ══════════════ PLAYERS ══════════════ */}
            {tab === 'players' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: '20px' }}>

                    {/* Left: form */}
                    <div style={panel}>
                        <h2 style={{
                            fontFamily: "'Barlow Condensed', sans-serif",
                            fontSize: '20px', fontWeight: 800,
                            color: editingId ? 'var(--blue)' : 'var(--gold)',
                            letterSpacing: '0.06em', marginBottom: '20px',
                        }}>{editingId ? '✏️ OYUNCU DÜZENLE' : '➕ OYUNCU EKLE'}</h2>

                        {/* Name + position */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                            <div>
                                <label style={labelStyle}>İsim</label>
                                <input style={inputStyle} placeholder="Ad Soyad"
                                    value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                            </div>
                            <div>
                                <label style={labelStyle}>Pozisyon</label>
                                <select style={{ ...inputStyle, background: '#0d1520' }}
                                    value={form.position}
                                    onChange={e => setForm(p => ({ ...p, position: e.target.value as Player['position'] }))}>
                                    <option value="GK">GK — Kaleci</option>
                                    <option value="DEF">DEF — Defans</option>
                                    <option value="MID">MID — Orta Saha</option>
                                    <option value="FWD">FWD — Forvet</option>
                                </select>
                            </div>
                        </div>

                        {/* Stats */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                            {statFields.map(({ key, label, emoji }) => (
                                <div key={key}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                                        <label style={{ ...labelStyle, marginBottom: 0 }}>{emoji} {label}</label>
                                        <span style={{
                                            fontFamily: "'Barlow Condensed', sans-serif",
                                            fontSize: '15px', fontWeight: 800, color: statColor(form[key]),
                                        }}>{form[key]}</span>
                                    </div>
                                    <input type="range" min={1} max={99}
                                        style={{ width: '100%', accentColor: statColor(form[key]) }}
                                        value={form[key]}
                                        onChange={e => setForm(p => ({ ...p, [key]: Number(e.target.value) }))} />
                                </div>
                            ))}
                        </div>

                        {/* Photo */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={labelStyle}>Fotoğraf</label>
                            <div onClick={() => fileRef.current?.click()} style={{
                                border: `2px dashed ${preview ? 'rgba(245,158,11,0.4)' : 'var(--border-2)'}`,
                                borderRadius: '10px', padding: '18px',
                                textAlign: 'center', cursor: 'pointer',
                                background: preview ? 'rgba(245,158,11,0.04)' : 'rgba(8,12,20,0.4)',
                                transition: 'all 0.2s',
                            }}>
                                {preview
                                    ? <img src={preview} style={{ width: '72px', height: '72px', borderRadius: '50%', objectFit: 'cover', margin: '0 auto', border: '2px solid rgba(245,158,11,0.5)' }} />
                                    : <div>
                                        <div style={{ fontSize: '28px', marginBottom: '5px' }}>📷</div>
                                        <div style={{ color: 'var(--text-3)', fontSize: '13px' }}>
                                            {uploading ? 'Yükleniyor…' : 'Tıkla veya sürükle'}
                                        </div>
                                    </div>
                                }
                            </div>
                            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
                        </div>

                        {/* ── CARD TEMPLATE PICKER ── */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={labelStyle}>🃏 Kart Şablonu Seç</label>
                            {cardTemplates.length === 0 ? (
                                <div style={{
                                    padding: '14px', borderRadius: '10px', textAlign: 'center',
                                    border: '1px dashed var(--border-2)',
                                    color: 'var(--text-3)', fontSize: '13px',
                                }}>
                                    Henüz kart şablonu yok —{' '}
                                    <button onClick={() => setTab('cards')} style={{
                                        background: 'none', border: 'none', cursor: 'pointer',
                                        color: 'var(--gold)', fontWeight: 700, fontSize: '13px',
                                        textDecoration: 'underline', padding: 0,
                                    }}>Kart Şablonları sekmesine git</button>
                                </div>
                            ) : (
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
                                    gap: '8px',
                                }}>
                                    {/* None option */}
                                    <div
                                        onClick={() => setForm(p => ({ ...p, card_template_id: '', card_template_url: '' }))}
                                        style={{
                                            borderRadius: '8px', overflow: 'hidden', cursor: 'pointer',
                                            border: `2px solid ${!form.card_template_id ? 'var(--gold)' : 'var(--border)'}`,
                                            background: !form.card_template_id ? 'rgba(245,158,11,0.08)' : 'rgba(8,12,20,0.5)',
                                            display: 'flex', flexDirection: 'column', alignItems: 'center',
                                            justifyContent: 'center', gap: '4px',
                                            padding: '10px 6px',
                                            transition: 'all 0.15s',
                                        }}
                                    >
                                        <span style={{ fontSize: '18px' }}>🚫</span>
                                        <span style={{
                                            fontFamily: "'Barlow Condensed', sans-serif",
                                            fontSize: '9px', fontWeight: 700, letterSpacing: '0.06em',
                                            color: !form.card_template_id ? 'var(--gold)' : 'var(--text-3)',
                                            textTransform: 'uppercase',
                                        }}>Varsayılan</span>
                                    </div>

                                    {cardTemplates.map(ct => {
                                        const isSelected = form.card_template_id === ct.id
                                        return (
                                            <div key={ct.id}
                                                onClick={() => setForm(p => ({ ...p, card_template_id: ct.id, card_template_url: ct.image_url }))}
                                                style={{
                                                    borderRadius: '8px', overflow: 'hidden', cursor: 'pointer',
                                                    border: `2px solid ${isSelected ? 'var(--gold)' : 'var(--border)'}`,
                                                    boxShadow: isSelected ? '0 0 12px rgba(245,158,11,0.3)' : 'none',
                                                    position: 'relative', transition: 'all 0.15s',
                                                }}
                                            >
                                                <img src={ct.image_url} alt={ct.name}
                                                    style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', display: 'block' }} />
                                                <div style={{
                                                    position: 'absolute', bottom: 0, left: 0, right: 0,
                                                    background: 'linear-gradient(transparent, rgba(8,12,20,0.9))',
                                                    padding: '8px 4px 4px',
                                                    fontFamily: "'Barlow Condensed', sans-serif",
                                                    fontSize: '9px', fontWeight: 700, letterSpacing: '0.05em',
                                                    color: isSelected ? 'var(--gold)' : 'rgba(241,245,249,0.7)',
                                                    textAlign: 'center', textTransform: 'uppercase',
                                                }}>{ct.name}</div>
                                                {isSelected && (
                                                    <div style={{
                                                        position: 'absolute', top: '4px', right: '4px',
                                                        width: '16px', height: '16px', borderRadius: '50%',
                                                        background: 'var(--gold)', display: 'flex',
                                                        alignItems: 'center', justifyContent: 'center',
                                                        fontSize: '9px',
                                                    }}>✓</div>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </div>

                        {/* ── EFFECT PICKER ── */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={labelStyle}>✨ Kart Efekti</label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
                                {[
                                    { value: 'none', label: 'Efektsiz', icon: '🃏', desc: 'Sade kart', color: 'rgba(241,245,249,0.15)', borderColor: 'rgba(241,245,249,0.4)', glow: 'none', textColor: 'var(--text)', dropShadow: 'none' },
                                    { value: 'fire', label: 'Alev', icon: '🔥', desc: 'Kor efekti', color: 'rgba(239,68,68,0.3)', borderColor: '#f59e0b', glow: '0 0 14px rgba(245,158,11,0.35)', textColor: '#f59e0b', dropShadow: 'drop-shadow(0 0 6px #f59e0b)' },
                                    { value: 'lightning', label: 'Yıldırım', icon: '⚡', desc: 'Elektrik', color: 'rgba(100,120,255,0.3)', borderColor: 'rgba(140,160,255,0.8)', glow: '0 0 14px rgba(100,120,255,0.4)', textColor: '#a0b4ff', dropShadow: 'drop-shadow(0 0 6px #a0b4ff)' },
                                    { value: 'holographic', label: 'Holografik', icon: '✦', desc: 'Gökkuşağı', color: 'rgba(168,85,247,0.25)', borderColor: 'rgba(168,85,247,0.8)', glow: '0 0 14px rgba(168,85,247,0.4)', textColor: '#c4b5fd', dropShadow: 'drop-shadow(0 0 6px #c4b5fd)' },
                                    { value: 'crown', label: 'Kraliyet', icon: '👑', desc: 'Altın taç', color: 'rgba(251,191,36,0.22)', borderColor: 'rgba(251,191,36,0.85)', glow: '0 0 14px rgba(251,191,36,0.5)', textColor: '#fbbf24', dropShadow: 'drop-shadow(0 0 6px #fbbf24)' },
                                ].map(e => {
                                    const isActive = form.effect_type === e.value
                                    return (
                                        <div key={e.value}
                                            onClick={() => setForm(p => ({ ...p, effect_type: e.value }))}
                                            style={{
                                                borderRadius: '10px', padding: '10px 8px', cursor: 'pointer', textAlign: 'center',
                                                border: `2px solid ${isActive ? e.borderColor : 'var(--border)'}`,
                                                background: isActive ? e.color : 'rgba(8,12,20,0.5)',
                                                boxShadow: isActive ? e.glow : 'none',
                                                transition: 'all 0.18s',
                                            }}
                                        >
                                            <div style={{ fontSize: '22px', marginBottom: '4px', filter: isActive ? e.dropShadow : 'none' }}>{e.icon}</div>
                                            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: isActive ? e.textColor : 'var(--text-3)' }}>{e.label}</div>
                                            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '10px', color: 'var(--text-3)', marginTop: '2px', opacity: 0.7 }}>{e.desc}</div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Color + Special */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
                            <div>
                                <label style={labelStyle}>Kart Rengi</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <input type="color" value={form.theme_color}
                                        onChange={e => setForm(p => ({ ...p, theme_color: e.target.value }))}
                                        style={{ width: '40px', height: '40px', borderRadius: '8px', border: '1px solid var(--border-2)', cursor: 'pointer', background: 'transparent' }} />
                                    <span style={{ color: 'var(--text-3)', fontSize: '12px', fontFamily: 'monospace' }}>{form.theme_color}</span>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '18px' }}>
                                <div onClick={() => setForm(p => ({ ...p, is_special: !p.is_special }))} style={{
                                    width: '44px', height: '24px', borderRadius: '12px',
                                    background: form.is_special ? 'var(--gold)' : 'rgba(241,245,249,0.1)',
                                    border: '1px solid var(--border-2)',
                                    cursor: 'pointer', position: 'relative', transition: 'background 0.2s',
                                }}>
                                    <div style={{
                                        position: 'absolute', top: '2px',
                                        left: form.is_special ? '22px' : '2px',
                                        width: '18px', height: '18px', borderRadius: '50%',
                                        background: form.is_special ? '#080c14' : 'var(--text-3)',
                                        transition: 'left 0.2s',
                                    }} />
                                </div>
                                <span style={{
                                    fontFamily: "'Barlow Condensed', sans-serif",
                                    fontSize: '14px', fontWeight: 700,
                                    color: form.is_special ? 'var(--gold)' : 'var(--text-3)',
                                }}>✦ Özel Oyuncu</span>
                            </div>
                        </div>

                        {/* Save */}
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={save} disabled={saving} style={{
                                flex: 1, padding: '11px', borderRadius: '9px', cursor: 'pointer', border: 'none',
                                background: 'var(--gold)', color: '#080c14',
                                fontFamily: "'Barlow Condensed', sans-serif",
                                fontSize: '16px', fontWeight: 800, letterSpacing: '0.08em',
                                opacity: saving ? 0.6 : 1, transition: 'all 0.2s',
                            }}>
                                {saving ? 'Kaydediliyor…' : editingId ? '✅ GÜNCELLE' : '➕ EKLE'}
                            </button>
                            {editingId && (
                                <button onClick={() => { setEditing(null); setForm(EMPTY_FORM); setPreview('') }} style={{
                                    padding: '11px 18px', borderRadius: '9px', cursor: 'pointer',
                                    background: 'transparent', color: 'var(--text-3)',
                                    border: '1px solid var(--border-2)',
                                    fontFamily: "'Barlow Condensed', sans-serif", fontSize: '15px', fontWeight: 700,
                                }}>İptal</button>
                            )}
                        </div>
                    </div>

                    {/* Right: live preview */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                        <div style={{ ...labelStyle, marginBottom: 0 }}>Canlı Önizleme</div>
                        <PlayerCard
                            player={{
                                id: 'preview', name: form.name || 'OYUNCU',
                                position: form.position,
                                shot: form.shot, pass: form.pass, pace: form.pace,
                                dri: form.dri, def: form.def, fiz: form.fiz,
                                theme_color: form.theme_color,
                                is_special: form.is_special,
                                photo_url: preview || undefined,
                                card_template_url: form.card_template_url || undefined,
                                effect_type: form.effect_type,
                            } as any}
                            size="lg"
                        />
                        {selectedCard && (
                            <div style={{
                                padding: '4px 12px', borderRadius: '999px',
                                background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)',
                                fontFamily: "'Barlow Condensed', sans-serif",
                                fontSize: '11px', fontWeight: 700, color: 'var(--gold)', letterSpacing: '0.06em',
                            }}>🃏 {selectedCard.name}</div>
                        )}
                        <span style={{ fontSize: '11px', color: 'var(--text-3)', fontFamily: "'Barlow Condensed', sans-serif" }}>
                            Tıkla → istatistikleri gör
                        </span>
                    </div>

                    {/* Bottom: player list */}
                    <div style={{ ...panel, gridColumn: '1 / -1' }}>
                        <h2 style={{
                            fontFamily: "'Barlow Condensed', sans-serif",
                            fontSize: '20px', fontWeight: 800,
                            color: 'var(--text)', letterSpacing: '0.06em', marginBottom: '16px',
                        }}>
                            KAYITLI OYUNCULAR
                            <span style={{ marginLeft: '8px', fontSize: '14px', color: 'var(--gold)', fontWeight: 700 }}>
                                {players.length}
                            </span>
                        </h2>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                            {players.map(p => (
                                <motion.div key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '11px 14px', borderRadius: '10px',
                                    background: 'rgba(8,12,20,0.5)', border: '1px solid var(--border)',
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        {p.photo_url
                                            ? <img src={p.photo_url} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: `1px solid ${p.theme_color}44` }} />
                                            : <div style={{
                                                width: '36px', height: '36px', borderRadius: '50%',
                                                background: `${p.theme_color}18`, border: `1px solid ${p.theme_color}44`,
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: '16px',
                                                color: p.theme_color,
                                            }}>{p.name.charAt(0)}</div>
                                        }
                                        <div>
                                            <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                {p.name} {p.is_special && <span style={{ color: 'var(--gold)', fontSize: '11px' }}>✦</span>}
                                                {(p as any).card_template_id && <span style={{ color: 'var(--blue)', fontSize: '11px' }}>🃏</span>}
                                            </div>
                                            <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>{p.position}</div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                        <button onClick={() => edit(p)} style={{
                                            padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 700,
                                            background: 'rgba(245,158,11,0.1)', color: 'var(--gold)',
                                            border: '1px solid rgba(245,158,11,0.2)', fontFamily: "'Barlow Condensed', sans-serif",
                                        }}>Düzenle</button>
                                        <button onClick={() => del(p.id)} style={{
                                            padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 700,
                                            background: 'rgba(239,68,68,0.1)', color: '#ef4444',
                                            border: '1px solid rgba(239,68,68,0.2)', fontFamily: "'Barlow Condensed', sans-serif",
                                        }}>Sil</button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ══════════════ CARD TEMPLATES ══════════════ */}
            {tab === 'cards' && (
                <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: '20px', alignItems: 'flex-start' }}>

                    {/* Upload form */}
                    <div style={panel}>
                        <h2 style={{
                            fontFamily: "'Barlow Condensed', sans-serif",
                            fontSize: '20px', fontWeight: 800, color: 'var(--gold)',
                            letterSpacing: '0.06em', marginBottom: '20px',
                        }}>🃏 YENİ KART ŞABLONU</h2>

                        <div style={{ marginBottom: '14px' }}>
                            <label style={labelStyle}>Kart Adı</label>
                            <input style={inputStyle} placeholder="örn: TOTY, UCL, Altın…"
                                value={cardName} onChange={e => setCardName(e.target.value)} />
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={labelStyle}>PNG Dosyası</label>
                            <div
                                onClick={() => cardFileRef.current?.click()}
                                style={{
                                    border: `2px dashed ${cardPreviewUrl ? 'rgba(245,158,11,0.5)' : 'var(--border-2)'}`,
                                    borderRadius: '12px', padding: '20px',
                                    textAlign: 'center', cursor: 'pointer',
                                    background: cardPreviewUrl ? 'rgba(245,158,11,0.03)' : 'rgba(8,12,20,0.4)',
                                    transition: 'all 0.2s',
                                    minHeight: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}
                            >
                                {cardPreviewUrl ? (
                                    <img src={cardPreviewUrl} alt="preview"
                                        style={{ maxHeight: '160px', maxWidth: '100%', objectFit: 'contain', borderRadius: '8px' }} />
                                ) : (
                                    <div>
                                        <div style={{ fontSize: '36px', marginBottom: '8px' }}>🃏</div>
                                        <div style={{ color: 'var(--text-3)', fontSize: '13px', fontWeight: 600 }}>
                                            PNG kartını buraya yükle
                                        </div>
                                        <div style={{ color: 'var(--text-3)', fontSize: '11px', marginTop: '4px', opacity: 0.6 }}>
                                            FIFA kart boyutları (3:4 oran) önerilir
                                        </div>
                                    </div>
                                )}
                            </div>
                            <input ref={cardFileRef} type="file" accept="image/png,image/*"
                                style={{ display: 'none' }} onChange={handleCardFile} />
                        </div>

                        <button onClick={saveCardTemplate} disabled={cardSaving} style={{
                            width: '100%', padding: '12px', borderRadius: '9px', cursor: 'pointer', border: 'none',
                            background: cardSaving ? 'rgba(245,158,11,0.5)' : 'var(--gold)', color: '#080c14',
                            fontFamily: "'Barlow Condensed', sans-serif",
                            fontSize: '16px', fontWeight: 800, letterSpacing: '0.08em',
                            transition: 'all 0.2s',
                        }}>
                            {cardSaving ? 'Yükleniyor…' : '⬆️ ŞABLONU KAYDET'}
                        </button>

                        <p style={{
                            marginTop: '12px', fontSize: '12px', color: 'var(--text-3)',
                            lineHeight: 1.5, fontFamily: "'Inter', sans-serif",
                        }}>
                            Supabase Storage'da <strong style={{ color: 'var(--text-2)' }}>card-templates</strong> adında public bir bucket oluşturulmuş olmalı.
                        </p>
                    </div>

                    {/* Template grid */}
                    <div>
                        <h2 style={{
                            fontFamily: "'Barlow Condensed', sans-serif",
                            fontSize: '20px', fontWeight: 800, color: 'var(--text)',
                            letterSpacing: '0.06em', marginBottom: '16px',
                        }}>
                            MEVCUT ŞABLONLAR
                            <span style={{ marginLeft: '8px', fontSize: '14px', color: 'var(--gold)', fontWeight: 700 }}>
                                {cardTemplates.length}
                            </span>
                        </h2>

                        {cardTemplates.length === 0 ? (
                            <div style={{
                                padding: '60px', textAlign: 'center',
                                border: '1px dashed var(--border)', borderRadius: '14px',
                                color: 'var(--text-3)', fontFamily: "'Barlow Condensed', sans-serif",
                                fontSize: '16px', letterSpacing: '0.06em',
                            }}>Henüz kart şablonu yok</div>
                        ) : (
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                                gap: '14px',
                            }}>
                                {cardTemplates.map((ct, i) => (
                                    <motion.div key={ct.id}
                                        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: i * 0.06 }}
                                        style={{
                                            borderRadius: '12px', overflow: 'hidden',
                                            background: 'var(--bg2)', border: '1px solid var(--border)',
                                            transition: 'border-color 0.15s',
                                        }}
                                    >
                                        <img src={ct.image_url} alt={ct.name}
                                            style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', display: 'block' }} />
                                        <div style={{ padding: '10px 12px' }}>
                                            <div style={{
                                                fontFamily: "'Barlow Condensed', sans-serif",
                                                fontSize: '13px', fontWeight: 800, letterSpacing: '0.06em',
                                                color: 'var(--text)', textTransform: 'uppercase', marginBottom: '8px',
                                            }}>{ct.name}</div>
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                <button
                                                    onClick={() => { setTab('players'); setForm(p => ({ ...p, card_template_id: ct.id, card_template_url: ct.image_url })) }}
                                                    style={{
                                                        flex: 1, padding: '4px 0', borderRadius: '5px', cursor: 'pointer', border: 'none',
                                                        background: 'rgba(245,158,11,0.12)', color: 'var(--gold)',
                                                        fontFamily: "'Barlow Condensed', sans-serif",
                                                        fontSize: '11px', fontWeight: 700, letterSpacing: '0.05em',
                                                    }}>Kullan</button>
                                                <button onClick={() => delCard(ct.id)} style={{
                                                    padding: '4px 8px', borderRadius: '5px', cursor: 'pointer', border: 'none',
                                                    background: 'rgba(239,68,68,0.1)', color: '#ef4444',
                                                    fontSize: '11px', fontWeight: 700,
                                                    fontFamily: "'Barlow Condensed', sans-serif",
                                                }}>Sil</button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ══════════════ MATCHES ══════════════ */}
            {tab === 'matches' && (
                <div style={{ ...panel, maxWidth: '560px' }}>
                    <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '22px', fontWeight: 800, color: 'var(--gold)', marginBottom: '20px' }}>MAÇ SONUCU GİR</h2>
                    <div style={{ marginBottom: '14px' }}>
                        <label style={labelStyle}>Maç Seç</label>
                        <select style={{ ...inputStyle, background: '#0d1520' }}
                            value={matchForm.match_id}
                            onChange={e => setMatchForm(p => ({ ...p, match_id: e.target.value }))}>
                            <option value="">Maç seç…</option>
                            {matches.map(m => <option key={m.id} value={m.id}>{m.date} {m.winner_team ? `· ${m.winner_team}` : ''}</option>)}
                        </select>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '12px', alignItems: 'end', marginBottom: '14px' }}>
                        <div style={{ textAlign: 'center' }}>
                            <label style={{ ...labelStyle, color: 'var(--gold)' }}>Takım A</label>
                            <input type="number" min={0} max={99}
                                style={{ ...inputStyle, textAlign: 'center', fontSize: '32px', fontWeight: 900, fontFamily: "'Barlow Condensed', sans-serif", padding: '12px' }}
                                value={matchForm.score_team_a}
                                onChange={e => setMatchForm(p => ({ ...p, score_team_a: Number(e.target.value) }))} />
                        </div>
                        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '24px', fontWeight: 800, color: 'var(--text-3)', paddingBottom: '10px' }}>—</div>
                        <div style={{ textAlign: 'center' }}>
                            <label style={{ ...labelStyle, color: 'var(--blue)' }}>Takım B</label>
                            <input type="number" min={0} max={99}
                                style={{ ...inputStyle, textAlign: 'center', fontSize: '32px', fontWeight: 900, fontFamily: "'Barlow Condensed', sans-serif", padding: '12px' }}
                                value={matchForm.score_team_b}
                                onChange={e => setMatchForm(p => ({ ...p, score_team_b: Number(e.target.value) }))} />
                        </div>
                    </div>
                    <div style={{ marginBottom: '16px' }}>
                        <label style={labelStyle}>MVP İsmi</label>
                        <input style={inputStyle} placeholder="Bu haftanın MVP'si…"
                            value={matchForm.mvp} onChange={e => setMatchForm(p => ({ ...p, mvp: e.target.value }))} />
                    </div>
                    <button onClick={saveMatch} style={{
                        width: '100%', padding: '12px', borderRadius: '9px', cursor: 'pointer', border: 'none',
                        background: 'var(--gold)', color: '#080c14',
                        fontFamily: "'Barlow Condensed', sans-serif", fontSize: '16px', fontWeight: 800, letterSpacing: '0.08em',
                    }}>💾 KAYDET</button>
                </div>
            )}

            {/* ══════════════ MOMENTS ══════════════ */}
            {tab === 'moments' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '600px' }}>
                    <div style={panel}>
                        <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '20px', fontWeight: 800, color: 'var(--gold)', marginBottom: '16px' }}>AN EKLE</h2>
                        {[
                            { label: 'Başlık', key: 'title', ph: 'Harika gol…' },
                            { label: 'Açıklama', key: 'description', ph: 'Ne yaşandı?' },
                            { label: 'YouTube URL', key: 'video_url', ph: 'https://youtu.be/…' },
                        ].map(f => (
                            <div key={f.key} style={{ marginBottom: '12px' }}>
                                <label style={labelStyle}>{f.label}</label>
                                <input style={inputStyle} placeholder={f.ph}
                                    value={(momentForm as any)[f.key]}
                                    onChange={e => setMForm(p => ({ ...p, [f.key]: e.target.value }))} />
                            </div>
                        ))}
                        <button onClick={saveMoment} style={{
                            padding: '10px 24px', borderRadius: '8px', cursor: 'pointer', border: 'none',
                            background: 'var(--gold)', color: '#080c14',
                            fontFamily: "'Barlow Condensed', sans-serif", fontSize: '15px', fontWeight: 800,
                        }}>➕ EKLE</button>
                    </div>
                    {moments.map(m => (
                        <div key={m.id} style={{ ...panel, padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <div style={{ fontWeight: 600, color: 'var(--text)' }}>{m.title}</div>
                                <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '2px' }}>{m.video_url}</div>
                            </div>
                            <button onClick={() => delMoment(m.id)} style={{
                                padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 700,
                                background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)',
                                fontFamily: "'Barlow Condensed', sans-serif",
                            }}>Sil</button>
                        </div>
                    ))}
                </div>
            )}

            {/* ══════════════ ABOUT ══════════════ */}
            {tab === 'about' && (
                <div style={{ ...panel, maxWidth: '560px' }}>
                    <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '20px', fontWeight: 800, color: 'var(--gold)', marginBottom: '20px' }}>HAKKIMIZDA DÜZENLE</h2>
                    {[
                        { key: 'location', label: '📍 Konum', ph: 'İstanbul, Kadıköy' },
                        { key: 'iban', label: '💳 IBAN', ph: 'TR00 0000…' },
                        { key: 'price_info', label: '💰 Ücret Bilgisi', ph: '150₺/kişi' },
                    ].map(f => (
                        <div key={f.key} style={{ marginBottom: '14px' }}>
                            <label style={labelStyle}>{f.label}</label>
                            <input style={inputStyle} placeholder={f.ph}
                                value={(about as any)[f.key] || ''}
                                onChange={e => setAbout(p => ({ ...p, [f.key]: e.target.value }))} />
                        </div>
                    ))}
                    <div style={{ marginBottom: '18px' }}>
                        <label style={labelStyle}>📝 Genel Bilgi</label>
                        <textarea rows={5} style={{ ...inputStyle, resize: 'none' } as any}
                            value={about.content || ''}
                            onChange={e => setAbout(p => ({ ...p, content: e.target.value }))} />
                    </div>
                    <button onClick={saveAbout} style={{
                        width: '100%', padding: '12px', borderRadius: '9px', cursor: 'pointer', border: 'none',
                        background: 'var(--gold)', color: '#080c14',
                        fontFamily: "'Barlow Condensed', sans-serif", fontSize: '16px', fontWeight: 800,
                    }}>💾 KAYDET</button>
                </div>
            )}
        </div>
    )
}