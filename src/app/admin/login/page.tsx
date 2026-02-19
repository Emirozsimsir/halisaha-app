'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

export default function AdminLogin() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const router = useRouter()

    const login = async () => {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) setError(error.message)
        else router.push('/admin')
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                className="glass rounded-2xl border border-[#00ff8844] p-8 w-full max-w-sm">
                <h1 className="font-['Orbitron'] text-2xl text-[#00ff88] font-black text-center mb-8">ADMiN GİRİŞ</h1>
                <input type="email" placeholder="E-posta"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mb-3 focus:border-[#00ff88] outline-none"
                    value={email} onChange={e => setEmail(e.target.value)} />
                <input type="password" placeholder="Şifre"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mb-4 focus:border-[#00ff88] outline-none"
                    value={password} onChange={e => setPassword(e.target.value)} />
                {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
                <button onClick={login}
                    className="w-full py-3 bg-[#00ff88] text-black font-['Orbitron'] font-black rounded-xl hover:bg-[#00cc66] transition-colors">
                    GİRİŞ YAP
                </button>
            </motion.div>
        </div>
    )
}