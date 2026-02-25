'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { Player } from '@/types'

/**
 * KOORDİNAT SİSTEMİ
 * ──────────────────
 * Hem SVG viewBox hem slot x/y değerleri 0-100 aralığında.
 * Saha sınırları: x: 3..97, y: 4..96
 * Orta nokta: x=50, y=50  ← buraya göre tüm slotlar simetrik
 * Yarı saha çizgisi: x=50, y=4..96
 */

interface SlotDef { id: string; label: string; x: number; y: number; team: 'A' | 'B' }

// Takım A: x 5-46 arası (sol yarı)
// Takım B: x 54-95 arası (sağ yarı) — A'nın aynası
// y: 50 = tam orta, yukarı azalır, aşağı artar

const FORMATIONS: Record<string, { label: string; slots: SlotDef[] }> = {
    '3-2-1': {
        label: '3-2-1',
        slots: [
            { id: 'a-gk', label: 'KALECİ', x: 3, y: 47, team: 'A' },
            { id: 'a-d1', label: 'DEF', x: 18, y: 22, team: 'A' },
            { id: 'a-d2', label: 'DEF', x: 18, y: 47, team: 'A' },
            { id: 'a-d3', label: 'DEF', x: 18, y: 78, team: 'A' },
            { id: 'a-m1', label: 'ORT', x: 33, y: 33, team: 'A' },
            { id: 'a-m2', label: 'ORT', x: 33, y: 67, team: 'A' },
            { id: 'a-f1', label: 'FWD', x: 40, y: 47, team: 'A' },
            { id: 'b-gk', label: 'KALECİ', x: 94, y: 47, team: 'B' },
            { id: 'b-d1', label: 'DEF', x: 82, y: 22, team: 'B' },
            { id: 'b-d2', label: 'DEF', x: 82, y: 47, team: 'B' },
            { id: 'b-d3', label: 'DEF', x: 82, y: 78, team: 'B' },
            { id: 'b-m1', label: 'ORT', x: 67, y: 33, team: 'B' },
            { id: 'b-m2', label: 'ORT', x: 67, y: 67, team: 'B' },
            { id: 'b-f1', label: 'FWD', x: 56, y: 47, team: 'B' },
        ],
    },
    '2-3-1': {
        label: '2-3-1',
        slots: [
            { id: 'a-gk', label: 'KALECİ', x: 3, y: 47, team: 'A' },
            { id: 'a-d1', label: 'DEF', x: 18, y: 33, team: 'A' },
            { id: 'a-d2', label: 'DEF', x: 18, y: 67, team: 'A' },
            { id: 'a-m1', label: 'ORT', x: 31, y: 17, team: 'A' },
            { id: 'a-m2', label: 'ORT', x: 31, y: 47, team: 'A' },
            { id: 'a-m3', label: 'ORT', x: 31, y: 83, team: 'A' },
            { id: 'a-f1', label: 'FWD', x: 44, y: 47, team: 'A' },
            { id: 'b-gk', label: 'KALECİ', x: 94, y: 47, team: 'B' },
            { id: 'b-d1', label: 'DEF', x: 82, y: 33, team: 'B' },
            { id: 'b-d2', label: 'DEF', x: 82, y: 67, team: 'B' },
            { id: 'b-m1', label: 'ORT', x: 69, y: 17, team: 'B' },
            { id: 'b-m2', label: 'ORT', x: 69, y: 47, team: 'B' },
            { id: 'b-m3', label: 'ORT', x: 69, y: 83, team: 'B' },
            { id: 'b-f1', label: 'FWD', x: 56, y: 47, team: 'B' },
        ],
    },
    '2-2-2': {
        label: '2-2-2',
        slots: [
            { id: 'a-gk', label: 'KALECİ', x: 3, y: 47, team: 'A' },
            { id: 'a-d1', label: 'DEF', x: 18, y: 33, team: 'A' },
            { id: 'a-d2', label: 'DEF', x: 18, y: 67, team: 'A' },
            { id: 'a-m1', label: 'ORT', x: 32, y: 33, team: 'A' },
            { id: 'a-m2', label: 'ORT', x: 32, y: 67, team: 'A' },
            { id: 'a-f1', label: 'FWD', x: 44, y: 22, team: 'A' },
            { id: 'a-f2', label: 'FWD', x: 44, y: 78, team: 'A' },
            { id: 'b-gk', label: 'KALECİ', x: 94, y: 47, team: 'B' },
            { id: 'b-d1', label: 'DEF', x: 82, y: 33, team: 'B' },
            { id: 'b-d2', label: 'DEF', x: 82, y: 67, team: 'B' },
            { id: 'b-m1', label: 'ORT', x: 68, y: 33, team: 'B' },
            { id: 'b-m2', label: 'ORT', x: 68, y: 67, team: 'B' },
            { id: 'b-f1', label: 'FWD', x: 56, y: 22, team: 'B' },
            { id: 'b-f2', label: 'FWD', x: 56, y: 78, team: 'B' },
        ],
    },
    '1-3-2': {
        label: '1-3-2',
        slots: [
            { id: 'a-gk', label: 'KALECİ', x: 3, y: 47, team: 'A' },
            { id: 'a-d1', label: 'DEF', x: 18, y: 47, team: 'A' },
            { id: 'a-m1', label: 'ORT', x: 30, y: 17, team: 'A' },
            { id: 'a-m2', label: 'ORT', x: 30, y: 47, team: 'A' },
            { id: 'a-m3', label: 'ORT', x: 30, y: 83, team: 'A' },
            { id: 'a-f1', label: 'FWD', x: 43, y: 33, team: 'A' },
            { id: 'a-f2', label: 'FWD', x: 43, y: 67, team: 'A' },
            { id: 'b-gk', label: 'KALECİ', x: 94, y: 47, team: 'B' },
            { id: 'b-d1', label: 'DEF', x: 82, y: 47, team: 'B' },
            { id: 'b-m1', label: 'ORT', x: 70, y: 17, team: 'B' },
            { id: 'b-m2', label: 'ORT', x: 70, y: 47, team: 'B' },
            { id: 'b-m3', label: 'ORT', x: 70, y: 83, team: 'B' },
            { id: 'b-f1', label: 'FWD', x: 57, y: 33, team: 'B' },
            { id: 'b-f2', label: 'FWD', x: 57, y: 67, team: 'B' },
        ],
    },
    '1-2-3': {
        label: '1-2-3',
        slots: [
            { id: 'a-gk', label: 'KALECİ', x: 3, y: 47, team: 'A' },
            { id: 'a-d1', label: 'DEF', x: 18, y: 33, team: 'A' },
            { id: 'a-d2', label: 'DEF', x: 18, y: 67, team: 'A' },
            { id: 'a-m1', label: 'ORT', x: 30, y: 47, team: 'A' },
            { id: 'a-f1', label: 'FWD', x: 42, y: 17, team: 'A' },
            { id: 'a-f2', label: 'FWD', x: 42, y: 47, team: 'A' },
            { id: 'a-f3', label: 'FWD', x: 42, y: 83, team: 'A' },
            { id: 'b-gk', label: 'KALECİ', x: 94, y: 47, team: 'B' },
            { id: 'b-d1', label: 'DEF', x: 82, y: 33, team: 'B' },
            { id: 'b-d2', label: 'DEF', x: 82, y: 67, team: 'B' },
            { id: 'b-m1', label: 'ORT', x: 70, y: 47, team: 'B' },
            { id: 'b-f1', label: 'FWD', x: 58, y: 17, team: 'B' },
            { id: 'b-f2', label: 'FWD', x: 58, y: 47, team: 'B' },
            { id: 'b-f3', label: 'FWD', x: 58, y: 83, team: 'B' },
        ],
    },
}

type FormationKey = keyof typeof FORMATIONS
const LS = {
    fontFamily: "'Barlow Condensed', sans-serif",
    fontSize: '10px', fontWeight: 700, letterSpacing: '0.18em',
    textTransform: 'uppercase' as const, color: 'var(--text-3)',
}

export default function DizilisPage() {
    const [players, setPlayers] = useState<Player[]>([])
    const [squadId, setSquadId] = useState<string | null>(null)
    const [formation, setFormation] = useState<FormationKey>('3-2-1')
    const [assignments, setAssignments] = useState<Record<string, string>>({})
    const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)

    const slots = FORMATIONS[formation].slots

    useEffect(() => { load() }, [])

    const load = async () => {
        const [{ data: pd }, { data: md }] = await Promise.all([
            supabase.from('players').select('*'),
            supabase.from('matches').select('*').order('date', { ascending: false }).limit(1),
        ])
        if (pd) setPlayers(pd)
        if (md?.[0]) { setSquadId(md[0].id); loadFormation(md[0].id) }
    }

    const loadFormation = async (id: string) => {
        const { data } = await supabase.from('formations').select('*').eq('match_id', id)
        if (!data || data.length === 0) return
        const fk = data[0]?.formation_key as FormationKey | undefined
        if (fk && FORMATIONS[fk]) setFormation(fk)
        const map: Record<string, string> = {}
        data.forEach((f: any) => { if (f.slot_id) map[f.slot_id] = f.player_id })
        setAssignments(map)
    }

    const save = async () => {
        if (!squadId) return alert('Önce kadro oluştur!')
        setSaving(true)
        try {
            await supabase.from('formations').delete().eq('match_id', squadId)
            const rows = Object.entries(assignments).map(([slot_id, player_id]) => {
                const slot = slots.find(s => s.id === slot_id)!
                return { match_id: squadId, slot_id, player_id, x_position: slot.x, y_position: slot.y, team: slot.team, formation_key: formation }
            })
            if (rows.length > 0) await supabase.from('formations').insert(rows)
            setSaved(true); setTimeout(() => setSaved(false), 2500)
        } finally { setSaving(false) }
    }

    const clear = async () => {
        if (!confirm('Tüm dizilişi temizle?')) return
        setAssignments({})
        if (squadId) await supabase.from('formations').delete().eq('match_id', squadId)
    }

    const assignedIds = new Set(
        Object.entries(assignments).filter(([sid]) => sid !== selectedSlot).map(([, pid]) => pid)
    )
    const availablePlayers = players.filter(p => !assignedIds.has(p.id))

    const assignPlayer = (pid: string) => {
        if (!selectedSlot) return
        setAssignments(prev => ({ ...prev, [selectedSlot]: pid }))
        setSelectedSlot(null)
    }

    const unassign = (slotId: string, e: React.MouseEvent) => {
        e.stopPropagation()
        setAssignments(prev => { const n = { ...prev }; delete n[slotId]; return n })
        if (selectedSlot === slotId) setSelectedSlot(null)
    }

    const changeFormation = (f: FormationKey) => {
        setFormation(f); setAssignments({}); setSelectedSlot(null)
    }

    const teamA = slots.filter(s => s.id.startsWith('a-'))
    const teamB = slots.filter(s => s.id.startsWith('b-'))
    const countA = teamA.filter(s => assignments[s.id]).length
    const countB = teamB.filter(s => assignments[s.id]).length

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }}
                style={{ marginBottom: '20px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <div style={LS}>Taktik Tahtası</div>
                    <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '36px', fontWeight: 900, color: 'var(--text)', letterSpacing: '0.04em', margin: '2px 0 4px' }}>
                        SAHA <span style={{ color: 'var(--gold)' }}>DİZİLİŞİ</span>
                    </h1>
                    <p style={{ color: 'var(--text-3)', fontSize: '13px', margin: 0 }}>
                        Slota tıkla → sağdan oyuncu seç · Kaleci slotları sabittir
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <AnimatePresence>
                        {saved && (
                            <motion.span initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                                style={{ padding: '7px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 700, fontFamily: "'Barlow Condensed', sans-serif", background: 'rgba(34,197,94,0.12)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.25)' }}>
                                ✅ Kaydedildi!
                            </motion.span>
                        )}
                    </AnimatePresence>
                    <button onClick={clear} style={{ padding: '9px 18px', borderRadius: '8px', cursor: 'pointer', background: 'rgba(239,68,68,0.08)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)', fontFamily: "'Barlow Condensed', sans-serif", fontSize: '14px', fontWeight: 700 }}>🗑 Temizle</button>
                    <button onClick={save} disabled={saving} style={{ padding: '9px 24px', borderRadius: '8px', cursor: saving ? 'not-allowed' : 'pointer', border: 'none', background: 'var(--gold)', color: '#080c14', fontFamily: "'Barlow Condensed', sans-serif", fontSize: '14px', fontWeight: 800, opacity: saving ? 0.6 : 1 }}>
                        {saving ? 'Kaydediliyor...' : '💾 Kaydet'}
                    </button>
                </div>
            </motion.div>

            {/* Formation picker */}
            <div style={{ marginBottom: '16px', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ ...LS, marginRight: '4px' }}>Diziliş:</span>
                {(Object.keys(FORMATIONS) as FormationKey[]).map(key => {
                    const active = formation === key
                    return (
                        <button key={key} onClick={() => changeFormation(key)} style={{
                            padding: '6px 16px', borderRadius: '8px', cursor: 'pointer',
                            fontFamily: "'Barlow Condensed', sans-serif", fontSize: '14px', fontWeight: 800, letterSpacing: '0.08em',
                            background: active ? 'var(--gold)' : 'rgba(241,245,249,0.05)',
                            color: active ? '#080c14' : 'var(--text-3)',
                            border: active ? 'none' : '1px solid var(--border-2)',
                            transition: 'all 0.15s',
                        }}>{FORMATIONS[key].label}</button>
                    )
                })}
                <span style={{ ...LS, marginLeft: 'auto' }}>{Object.keys(assignments).length} / {slots.length} slot dolu</span>
            </div>

            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>

                {/* ── FIELD ── */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    {/*
                        paddingBottom: '60%' → saha 100 birim geniş, 60 birim yüksek.
                        SVG viewBox="0 0 100 100" → her iki eksen 0-100.
                        Slotların left/top % değerleri de 0-100 → tam uyumlu.
                    */}
                    <div style={{
                        position: 'relative',
                        width: '100%',
                        paddingBottom: '60%',
                        borderRadius: '16px',
                        overflow: 'hidden',
                        boxShadow: selectedSlot
                            ? '0 0 0 2.5px rgba(245,158,11,0.6), 0 24px 80px rgba(0,0,0,0.7)'
                            : '0 0 0 1px rgba(241,245,249,0.07), 0 24px 80px rgba(0,0,0,0.7)',
                        transition: 'box-shadow 0.2s',
                    }}>
                        {/* Grass stripes */}
                        <div style={{
                            position: 'absolute', inset: 0,
                            background: 'linear-gradient(180deg,#1b5e32 0%,#154d28 8.33%,#1b5e32 8.33%,#1b5e32 16.66%,#154d28 16.66%,#154d28 25%,#1b5e32 25%,#1b5e32 33.33%,#154d28 33.33%,#154d28 41.66%,#1b5e32 41.66%,#1b5e32 50%,#154d28 50%,#154d28 58.33%,#1b5e32 58.33%,#1b5e32 66.66%,#154d28 66.66%,#154d28 75%,#1b5e32 75%,#1b5e32 83.33%,#154d28 83.33%,#154d28 91.66%,#1b5e32 91.66%,#1b5e32 100%)',
                        }} />

                        {/*
                            SVG viewBox="0 0 100 100" + preserveAspectRatio="none"
                            → SVG koordinatları (0-100, 0-100) birebir slot % koordinatlarıyla örtüşür.
                            Saha içi çizgiler bu koordinat sistemine göre çizildi.
                        */}
                        <svg
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
                        >
                            {/* Saha dış çizgisi */}
                            <rect x="3" y="4" width="94" height="92" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="0.7" />

                            {/* ── ORTA (YARI SAHA) ÇİZGİSİ ── */}
                            <line x1="50" y1="4" x2="50" y2="96" stroke="rgba(255,255,255,0.8)" strokeWidth="0.7" />

                            {/* Orta daire — ellipse çünkü viewBox kare ama alan dikdörtgen */}
                            <ellipse cx="50" cy="50" rx="11" ry="17" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.6" />

                            {/* Orta nokta */}
                            <circle cx="50" cy="50" r="1.4" fill="white" opacity="0.95" />

                            {/* Sol ceza sahası */}
                            <rect x="3" y="27" width="17" height="46" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.55" />
                            {/* Sol küçük alan */}
                            <rect x="3" y="38" width="6" height="24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="0.4" />
                            {/* Sol kale */}
                            <rect x="1" y="43" width="2" height="14" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.9)" strokeWidth="0.5" />

                            {/* Sağ ceza sahası */}
                            <rect x="80" y="27" width="17" height="46" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.55" />
                            {/* Sağ küçük alan */}
                            <rect x="91" y="38" width="6" height="24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="0.4" />
                            {/* Sağ kale */}
                            <rect x="97" y="43" width="2" height="14" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.9)" strokeWidth="0.5" />

                            {/* Köşe yayları */}
                            <path d="M3 7 A3 3 0 0 1 6 4" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="0.4" />
                            <path d="M94 4 A3 3 0 0 1 97 7" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="0.4" />
                            <path d="M3 93 A3 3 0 0 0 6 96" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="0.4" />
                            <path d="M94 96 A3 3 0 0 0 97 93" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="0.4" />

                            {/* Takım etiketleri */}
                            <text x="26" y="12" textAnchor="middle" fill="rgba(245,158,11,0.65)" fontSize="5" fontFamily="Barlow Condensed,sans-serif" fontWeight="800" letterSpacing="0.6">TAKIM A</text>
                            <text x="74" y="12" textAnchor="middle" fill="rgba(59,130,246,0.65)" fontSize="5" fontFamily="Barlow Condensed,sans-serif" fontWeight="800" letterSpacing="0.6">TAKIM B</text>
                        </svg>

                        {/* ── SLOTLAR ── */}
                        {slots.map(slot => {
                            const playerId = assignments[slot.id]
                            const player = playerId ? players.find(p => p.id === playerId) : null
                            const isSelected = selectedSlot === slot.id
                            const isGK = slot.label === 'KALECİ'
                            const teamColor = slot.id.startsWith('a-') ? '#f59e0b' : '#3b82f6'
                            const isEmpty = !player

                            return (
                                <motion.div
                                    key={slot.id}
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    onClick={() => setSelectedSlot(isSelected ? null : slot.id)}
                                    style={{
                                        position: 'absolute',
                                        left: `${slot.x}%`,
                                        top: `${slot.y}%`,
                                        transform: 'translate(-50%, -50%)',
                                        zIndex: isSelected ? 20 : 10,
                                        cursor: 'pointer',
                                    }}
                                >
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                                        {/* Avatar dairesi */}
                                        <div style={{
                                            width: isEmpty ? '36px' : '42px',
                                            height: isEmpty ? '36px' : '42px',
                                            borderRadius: '50%',
                                            overflow: 'hidden',
                                            border: isSelected
                                                ? '3px solid #fff'
                                                : `2.5px solid ${isEmpty ? teamColor + '55' : teamColor}`,
                                            boxShadow: isSelected
                                                ? `0 0 0 3px ${teamColor}, 0 0 20px ${teamColor}bb`
                                                : isEmpty
                                                    ? `0 0 0 1px rgba(0,0,0,0.3)`
                                                    : `0 0 0 2px rgba(0,0,0,0.6), 0 0 16px ${teamColor}88`,
                                            background: isEmpty ? `${teamColor}0d` : (player?.photo_url ? undefined : `${teamColor}22`),
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            transition: 'all 0.15s',
                                        }}>
                                            {isEmpty
                                                ? <span style={{ fontSize: '13px', opacity: 0.7 }}>{isGK ? '🧤' : '+'}</span>
                                                : player?.photo_url
                                                    ? <img src={player.photo_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    : <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: '16px', color: teamColor }}>{player!.name.charAt(0)}</span>
                                            }
                                        </div>

                                        {/* İsim etiketi */}
                                        <div style={{
                                            marginTop: '3px', padding: '2px 6px', borderRadius: '4px',
                                            background: isEmpty ? 'rgba(8,12,20,0.65)' : 'rgba(8,12,20,0.92)',
                                            backdropFilter: 'blur(4px)',
                                            border: `1px solid ${isSelected ? 'rgba(255,255,255,0.3)' : teamColor + '33'}`,
                                            fontFamily: "'Barlow Condensed', sans-serif",
                                            fontSize: '8px', fontWeight: 800,
                                            color: isEmpty ? teamColor + 'aa' : '#f1f5f9',
                                            whiteSpace: 'nowrap', letterSpacing: '0.08em',
                                        }}>
                                            {isEmpty ? slot.label : player!.name.split(' ')[0].toUpperCase()}
                                        </div>

                                        {/* Kaleci rozeti */}
                                        {isGK && (
                                            <div style={{
                                                position: 'absolute', top: '-5px', left: '-5px',
                                                width: '15px', height: '15px', borderRadius: '50%',
                                                background: teamColor, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontSize: '7px', fontWeight: 900, color: '#080c14',
                                                fontFamily: "'Barlow Condensed', sans-serif",
                                                boxShadow: '0 0 6px rgba(0,0,0,0.7)', zIndex: 5,
                                            }}>K</div>
                                        )}

                                        {/* Sil butonu */}
                                        {!isEmpty && (
                                            <button
                                                onClick={e => unassign(slot.id, e)}
                                                className="group-hover:opacity-100"
                                                style={{
                                                    position: 'absolute', top: '-5px', right: '-5px',
                                                    width: '16px', height: '16px', borderRadius: '50%',
                                                    background: '#ef4444', border: '2px solid rgba(8,12,20,0.9)',
                                                    cursor: 'pointer', color: '#fff', fontSize: '8px',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    opacity: 0, transition: 'opacity 0.15s', zIndex: 20,
                                                }}
                                            >✕</button>
                                        )}
                                    </div>
                                </motion.div>
                            )
                        })}

                        {/* Seçim çerçevesi */}
                        {selectedSlot && (
                            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', border: '2px dashed rgba(245,158,11,0.35)', borderRadius: '14px' }} />
                        )}
                    </div>

                    {/* Info bar */}
                    <div style={{ marginTop: '10px', display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
                        {[{ color: '#f59e0b', label: 'TAKIM A', count: countA }, { color: '#3b82f6', label: 'TAKIM B', count: countB }].map(t => (
                            <div key={t.label} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                                <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: t.color, boxShadow: `0 0 8px ${t.color}88` }} />
                                <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '12px', fontWeight: 700, color: 'var(--text-3)', letterSpacing: '0.08em' }}>
                                    {t.label} — {t.count}/7
                                </span>
                            </div>
                        ))}
                        {selectedSlot && (
                            <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '12px', color: '#f59e0b', fontWeight: 700, letterSpacing: '0.06em' }}>
                                ← Sağdan oyuncu seç
                            </span>
                        )}
                    </div>
                </div>

                {/* ── OYUNCU PANELİ ── */}
                <div style={{
                    width: '200px', flexShrink: 0,
                    background: 'var(--bg2)',
                    border: `1px solid ${selectedSlot ? 'rgba(245,158,11,0.35)' : 'var(--border)'}`,
                    borderRadius: '12px', padding: '12px',
                    position: 'sticky', top: '80px',
                    maxHeight: 'calc(100vh - 140px)', display: 'flex', flexDirection: 'column',
                    transition: 'border-color 0.2s',
                }}>
                    <div style={{ ...LS, marginBottom: '8px' }}>
                        {selectedSlot
                            ? <span style={{ color: '#f59e0b' }}>Oyuncu Seç</span>
                            : 'Oyuncular'
                        }
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {availablePlayers.map(p => (
                            <motion.div
                                key={p.id}
                                whileHover={{ x: selectedSlot ? 3 : 0 }}
                                onClick={() => selectedSlot && assignPlayer(p.id)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '8px',
                                    padding: '7px 9px', borderRadius: '8px',
                                    background: selectedSlot ? 'rgba(245,158,11,0.04)' : 'rgba(8,12,20,0.4)',
                                    border: `1px solid ${selectedSlot ? 'rgba(245,158,11,0.18)' : 'var(--border)'}`,
                                    cursor: selectedSlot ? 'pointer' : 'default',
                                    transition: 'all 0.12s',
                                }}
                            >
                                {p.photo_url
                                    ? <img src={p.photo_url} style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                                    : <div style={{ width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0, background: `${p.theme_color || '#f59e0b'}18`, border: `1px solid ${p.theme_color || '#f59e0b'}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: '13px', color: p.theme_color || '#f59e0b' }}>{p.name.charAt(0)}</div>
                                }
                                <div style={{ minWidth: 0, flex: 1 }}>
                                    <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                                    <div style={{ fontSize: '9px', color: 'var(--text-3)', fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700 }}>{p.position}</div>
                                </div>
                                {selectedSlot && (
                                    <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '1.5px solid rgba(245,158,11,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'rgba(245,158,11,0.6)' }} />
                                    </div>
                                )}
                            </motion.div>
                        ))}
                        {availablePlayers.length === 0 && (
                            <div style={{ textAlign: 'center', color: 'var(--text-3)', fontSize: '11px', padding: '20px 0' }}>
                                Tüm oyuncular<br />yerleştirildi ✅
                            </div>
                        )}
                    </div>

                    {/* Yerleştirilenler özeti */}
                    {Object.keys(assignments).length > 0 && (
                        <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid var(--border)' }}>
                            <div style={{ ...LS, marginBottom: '6px', color: 'rgba(245,158,11,0.55)' }}>Yerleştirildi</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', maxHeight: '130px', overflowY: 'auto' }}>
                                {Object.entries(assignments).map(([slotId, pid]) => {
                                    const slot = slots.find(s => s.id === slotId)
                                    const player = players.find(p => p.id === pid)
                                    if (!slot || !player) return null
                                    const color = slotId.startsWith('a-') ? '#f59e0b' : '#3b82f6'
                                    return (
                                        <div key={slotId} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10px', color: 'var(--text-2)' }}>
                                            <span style={{ color, fontSize: '7px', flexShrink: 0 }}>▶</span>
                                            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{player.name}</span>
                                            <span style={{ color, fontSize: '8px', fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, flexShrink: 0 }}>{slot.label[0]}</span>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}