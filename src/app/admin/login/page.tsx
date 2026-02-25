'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

export default function AdminLogin() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const login = async () => {
        setLoading(true); setError('')
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) { setError(error.message); setLoading(false) }
        else router.push('/admin')
    }

    const inputStyle = {
        width: '100%', padding: '12px 16px', marginBottom: '12px',
        background: 'rgba(8,12,20,0.8)', border: '1px solid rgba(241,245,249,0.13)',
        borderRadius: '10px', color: '#f1f5f9', fontSize: '15px',
        fontFamily: "'Inter', sans-serif", outline: 'none',
        transition: 'border-color 0.2s, box-shadow 0.2s',
    }

    return (
        <div style={{
            minHeight: '100vh', display: 'flex',
            alignItems: 'center', justifyContent: 'center', padding: '24px',
        }}>
            <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                style={{
                    width: '100%', maxWidth: '380px',
                    background: 'var(--bg2)', border: '1px solid var(--border)',
                    borderRadius: '18px', padding: '40px 36px',
                    boxShadow: '0 40px 100px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)',
                }}
            >
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        width: '52px', height: '52px', borderRadius: '14px',
                        background: 'rgba(245,158,11,0.12)',
                        border: '1px solid rgba(245,158,11,0.25)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '26px', margin: '0 auto 14px',
                    }}>⚽</div>
                    <h1 style={{
                        fontFamily: "'Barlow Condensed', sans-serif",
                        fontSize: '28px', fontWeight: 900, letterSpacing: '0.06em',
                        color: 'var(--text)', margin: '0 0 4px',
                    }}>ADMİN <span style={{ color: 'var(--gold)' }}>GİRİŞİ</span></h1>
                    <p style={{
                        fontFamily: "'Barlow Condensed', sans-serif",
                        fontSize: '12px', fontWeight: 600, letterSpacing: '0.14em',
                        color: 'var(--text-3)', margin: 0,
                    }}>HALISAHA YÖNETİM PANELİ</p>
                </div>

                {/* Form */}
                <div>
                    <label style={{
                        fontFamily: "'Barlow Condensed', sans-serif",
                        fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em',
                        textTransform: 'uppercase', color: 'var(--text-3)',
                        display: 'block', marginBottom: '6px',
                    }}>E-posta</label>
                    <input
                        type="email" placeholder="admin@email.com"
                        value={email} onChange={e => setEmail(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && login()}
                        style={inputStyle}
                        onFocus={e => {
                            e.target.style.borderColor = 'rgba(245,158,11,0.5)'
                            e.target.style.boxShadow = '0 0 0 3px rgba(245,158,11,0.08)'
                        }}
                        onBlur={e => {
                            e.target.style.borderColor = 'rgba(241,245,249,0.13)'
                            e.target.style.boxShadow = 'none'
                        }}
                    />

                    <label style={{
                        fontFamily: "'Barlow Condensed', sans-serif",
                        fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em',
                        textTransform: 'uppercase', color: 'var(--text-3)',
                        display: 'block', marginBottom: '6px',
                    }}>Şifre</label>
                    <input
                        type="password" placeholder="••••••••"
                        value={password} onChange={e => setPassword(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && login()}
                        style={inputStyle}
                        onFocus={e => {
                            e.target.style.borderColor = 'rgba(245,158,11,0.5)'
                            e.target.style.boxShadow = '0 0 0 3px rgba(245,158,11,0.08)'
                        }}
                        onBlur={e => {
                            e.target.style.borderColor = 'rgba(241,245,249,0.13)'
                            e.target.style.boxShadow = 'none'
                        }}
                    />

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                            style={{
                                padding: '10px 14px', borderRadius: '8px', marginBottom: '12px',
                                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                                color: '#ef4444', fontSize: '13px',
                                fontFamily: "'Inter', sans-serif",
                            }}
                        >{error}</motion.div>
                    )}

                    <button
                        onClick={login} disabled={loading}
                        style={{
                            width: '100%', padding: '13px',
                            borderRadius: '10px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                            background: loading ? 'rgba(245,158,11,0.5)' : 'var(--gold)',
                            color: '#080c14',
                            fontFamily: "'Barlow Condensed', sans-serif",
                            fontSize: '16px', fontWeight: 800, letterSpacing: '0.1em',
                            transition: 'all 0.2s',
                            marginTop: '4px',
                        }}
                    >
                        {loading ? 'GİRİŞ YAPILIYOR...' : 'GİRİŞ YAP'}
                    </button>
                </div>
            </motion.div>
        </div>
    )
}