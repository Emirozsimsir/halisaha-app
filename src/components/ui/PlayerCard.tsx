'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Player } from '@/types'

interface Props {
    player: Player & { card_template_url?: string; effect_type?: string }
    onClick?: () => void
    selected?: boolean
    size?: 'sm' | 'md' | 'lg'
}

const STATS = [
    { key: 'shot' as const, label: 'ŞUT' },
    { key: 'pace' as const, label: 'HIZ' },
    { key: 'pass' as const, label: 'PAS' },
    { key: 'dri' as const, label: 'DRI' },
    { key: 'def' as const, label: 'DEF' },
    { key: 'fiz' as const, label: 'FİZ' },
]

function getStatColor(v: number) {
    if (v >= 90) return '#f59e0b'
    if (v >= 80) return '#fbbf24'
    if (v >= 70) return '#3b82f6'
    if (v >= 60) return '#94a3b8'
    return '#ef4444'
}

function StatBar({ label, value, delay = 0 }: { label: string; value: number; delay?: number }) {
    const [w, setW] = useState(0)
    useEffect(() => {
        const t = setTimeout(() => setW(value), delay + 80)
        return () => clearTimeout(t)
    }, [value, delay])
    const color = getStatColor(value)
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '5px' }}>
            <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '9px', fontWeight: 700, color: 'rgba(241,245,249,0.45)', width: '22px', letterSpacing: '0.06em' }}>{label}</span>
            <div style={{ flex: 1, height: '2px', background: 'rgba(241,245,249,0.06)', borderRadius: '1px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${w}%`, background: `linear-gradient(90deg, ${color}99, ${color})`, borderRadius: '1px', transition: 'width 0.65s cubic-bezier(0.4,0,0.2,1)', boxShadow: `0 0 6px ${color}55` }} />
            </div>
            <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '11px', fontWeight: 700, color, width: '20px', textAlign: 'right' }}>{value}</span>
        </div>
    )
}

/* ════════════════════════════════════════
   🔥 FIRE EFFECT
════════════════════════════════════════ */
function FireEffect({ accent }: { accent: string }) {
    const flames = Array.from({ length: 18 }, (_, i) => ({
        id: i, x: 4 + (i * 5.5) % 92, size: 9 + (i * 3) % 14,
        dur: 1.1 + (i % 4) * 0.3, delay: (i * 0.17) % 1.6,
        color: i % 3 === 0 ? '#ef4444' : i % 3 === 1 ? '#f97316' : '#f59e0b',
    }))
    const embers = Array.from({ length: 20 }, (_, i) => ({
        id: i, x: 3 + (i * 4.8) % 94, size: 2 + (i % 3),
        dur: 0.8 + (i % 3) * 0.45, delay: (i * 0.13) % 1.9,
    }))
    const sparkles = Array.from({ length: 14 }, (_, i) => ({
        id: i, left: `${6 + (i * 7) % 84}%`, top: `${4 + (i * 11) % 80}%`,
        color: i % 3 === 0 ? '#fff' : i % 3 === 1 ? accent : '#fbbf24',
        size: i % 3 === 0 ? 3 : 2, dur: 1.3 + (i % 3) * 0.5, delay: i * 0.2,
    }))
    return (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', borderRadius: 'inherit' }}>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%', background: 'linear-gradient(to top, rgba(239,68,68,0.28) 0%, rgba(249,115,22,0.16) 30%, rgba(245,158,11,0.07) 60%, transparent 100%)' }} />
            {flames.map(f => (
                <motion.div key={f.id} style={{ position: 'absolute', bottom: '-4px', left: `${f.x}%`, width: `${f.size}px`, height: `${f.size * 2.4}px`, borderRadius: '50% 50% 28% 28% / 60% 60% 40% 40%', background: `radial-gradient(ellipse at 50% 80%, ${f.color}ee 0%, ${f.color}55 55%, transparent 100%)`, filter: `blur(${f.size * 0.2}px)`, transformOrigin: 'bottom center' }}
                    animate={{ scaleY: [1, 1.6, 0.7, 1.4, 1], scaleX: [1, 0.75, 1.25, 0.85, 1], x: [0, f.id % 2 === 0 ? 2.5 : -2.5, 0], opacity: [0.65, 1, 0.75, 1, 0.65] }}
                    transition={{ duration: f.dur, repeat: Infinity, delay: f.delay, ease: 'easeInOut' }} />
            ))}
            {embers.map(s => (
                <motion.div key={s.id} style={{ position: 'absolute', bottom: '0%', left: `${s.x}%`, width: `${s.size}px`, height: `${s.size}px`, borderRadius: '50%', background: s.id % 2 === 0 ? '#f97316' : '#fbbf24', boxShadow: `0 0 ${s.size * 3}px #f59e0b` }}
                    animate={{ y: [0, -(55 + (s.id % 5) * 18)], x: [0, ((s.id % 3) - 1) * 14], opacity: [1, 0.5, 0], scale: [1, 0.5, 0] }}
                    transition={{ duration: s.dur, repeat: Infinity, delay: s.delay, ease: 'easeOut' }} />
            ))}
            <motion.div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(108deg, transparent 33%, rgba(255,200,50,0.2) 50%, transparent 67%)' }}
                animate={{ x: ['-120%', '220%'] }} transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }} />
            {sparkles.map(s => (
                <motion.div key={s.id} style={{ position: 'absolute', left: s.left, top: s.top, width: `${s.size}px`, height: `${s.size}px`, borderRadius: '50%', background: s.color, boxShadow: `0 0 ${s.size * 4}px ${s.color}` }}
                    animate={{ opacity: [0, 1, 0], scale: [0, 1.8, 0] }} transition={{ duration: s.dur, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }} />
            ))}
            <motion.div style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', boxShadow: 'inset 0 0 0 1.5px rgba(245,158,11,0.6)' }}
                animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} />
        </div>
    )
}

/* ════════════════════════════════════════
   ⚡ LIGHTNING EFFECT
════════════════════════════════════════ */
const BOLTS: { d: string; delay: string; dur: string; branch?: boolean }[] = [
    { d: 'M54,0 L41,62 L61,65 L33,155 L57,158 L22,268 L46,271 L14,380', delay: '0s', dur: '2.8s' },
    { d: 'M148,0 L135,52 L158,55 L122,138 L148,141 L108,255 L132,258 L95,380', delay: '0.6s', dur: '3.1s' },
    { d: 'M88,0 L104,74 L82,77 L115,165 L90,168 L118,285 L94,288 L122,380', delay: '1.1s', dur: '2.5s' },
    { d: 'M205,0 L190,58 L212,61 L178,152 L202,155 L162,272 L186,275 L148,380', delay: '1.7s', dur: '3.4s' },
    { d: 'M32,0 L22,42 L41,44 L16,112 L38,115 L8,210', delay: '0.3s', dur: '2.2s' },
    { d: 'M232,8 L218,70 L240,73 L208,158 L233,161 L194,288', delay: '1.4s', dur: '2.9s' },
    { d: 'M41,62 L22,100 L38,103 L12,152', delay: '0.1s', dur: '2.8s', branch: true },
    { d: 'M122,138 L98,178 L116,181 L82,228', delay: '0.7s', dur: '3.1s', branch: true },
    { d: 'M82,77 L60,118 L77,121 L48,172', delay: '1.2s', dur: '2.5s', branch: true },
    { d: 'M178,152 L155,192 L172,195 L138,246', delay: '1.8s', dur: '3.4s', branch: true },
]
const NODES = [
    [41, 62], [61, 65], [33, 155], [57, 158],
    [135, 52], [158, 55], [122, 138], [148, 141],
    [104, 74], [82, 77], [115, 165], [90, 168],
    [190, 58], [212, 61], [178, 152], [202, 155],
]

function LightningEffect() {
    return (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', borderRadius: 'inherit', overflow: 'hidden' }}>
            <style>{`
        @keyframes lx-bolt {
          0%,100%{ opacity:0 }
          3%     { opacity:0.95 }
          5%     { opacity:0.5 }
          7%     { opacity:1 }
          12%    { opacity:0 }
        }
        @keyframes lx-node {
          0%,100%{ opacity:0; transform:scale(0) }
          5%     { opacity:1; transform:scale(1.6) }
          10%    { opacity:0; transform:scale(0) }
        }
        @keyframes lx-flash {
          0%,100%{ opacity:0 }
          50%    { opacity:1 }
        }
        @keyframes lx-sweep {
          0%  { transform:translateX(-130%) }
          100%{ transform:translateX(230%) }
        }
        @keyframes lx-border {
          0%,100%{ opacity:0.25 }
          50%    { opacity:0.9 }
        }
        @keyframes lx-spark {
          0%,100%{ opacity:0; transform:scale(0) }
          50%    { opacity:1; transform:scale(1) }
        }
      `}</style>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, rgba(70,90,255,0.1) 0%, transparent 68%)' }} />
            <svg viewBox="0 0 270 380" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', mixBlendMode: 'screen', overflow: 'visible' }} aria-hidden="true">
                <defs>
                    <filter id="lx-glow-soft" x="-60%" y="-5%" width="220%" height="110%">
                        <feGaussianBlur stdDeviation="4" result="blur" />
                        <feColorMatrix in="blur" type="matrix" values="0.3 0 0 0 0.4   0 0.3 0 0 0.55   0 0 0.3 0 1   0 0 0 0.7 0" result="colored" />
                        <feComposite in="SourceGraphic" in2="colored" operator="over" />
                    </filter>
                    <filter id="lx-glow-core" x="-30%" y="-5%" width="160%" height="110%">
                        <feGaussianBlur stdDeviation="1.5" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                </defs>
                {BOLTS.map((b, i) => (
                    <g key={i} style={{ animation: `lx-bolt ${b.dur} ${b.delay} infinite`, opacity: 0 }}>
                        {!b.branch && (<path d={b.d} stroke="rgba(100,120,255,0.45)" strokeWidth="5" fill="none" filter="url(#lx-glow-soft)" strokeLinecap="round" />)}
                        <path d={b.d} stroke={b.branch ? 'rgba(140,160,255,0.35)' : 'rgba(170,190,255,0.7)'} strokeWidth={b.branch ? '2' : '1.8'} fill="none" filter="url(#lx-glow-core)" strokeLinecap="round" />
                        <path d={b.d} stroke="rgba(245,248,255,0.95)" strokeWidth={b.branch ? '0.5' : '0.8'} fill="none" strokeLinecap="round" />
                    </g>
                ))}
                {NODES.map(([cx, cy], i) => (
                    <circle key={i} cx={cx} cy={cy} r="3" fill="white" filter="url(#lx-glow-soft)"
                        style={{ animation: `lx-node ${1.6 + (i % 5) * 0.28}s ${(i * 0.19) % 1.8}s infinite`, opacity: 0, transformOrigin: `${cx}px ${cy}px` }} />
                ))}
            </svg>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 48% 28%, rgba(90,110,255,0.16) 0%, transparent 58%)', animation: 'lx-flash 2.8s 0.05s infinite' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 68% 62%, rgba(70,90,255,0.1) 0%, transparent 52%)', animation: 'lx-flash 3.5s 1.1s infinite' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 30% 75%, rgba(100,120,255,0.08) 0%, transparent 45%)', animation: 'lx-flash 2.2s 1.8s infinite' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(106deg, transparent 28%, rgba(160,180,255,0.18) 50%, transparent 72%)', animation: 'lx-sweep 2.1s 0.4s infinite ease-in-out' }} />
            <div style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', boxShadow: 'inset 0 0 0 1.5px rgba(140,165,255,0.65), inset 0 0 18px rgba(80,100,255,0.1)', animation: 'lx-border 1.5s infinite' }} />
            {([
                [8, 14, 3], [24, 46, 2], [50, 19, 3], [72, 34, 2], [16, 79, 2], [64, 66, 3],
                [86, 23, 2], [91, 57, 3], [78, 89, 2], [36, 93, 2], [56, 8, 3], [11, 56, 2],
            ] as [number, number, number][]).map(([l, t, sz], i) => (
                <div key={i} style={{ position: 'absolute', left: `${l}%`, top: `${t}%`, width: `${sz}px`, height: `${sz}px`, borderRadius: '50%', background: i % 2 === 0 ? '#a8bcff' : '#ffffff', boxShadow: `0 0 ${sz * 3}px ${i % 2 === 0 ? '#6080ff' : '#c0d0ff'}`, animation: `lx-spark ${0.7 + (i % 4) * 0.22}s ${(i * 0.17) % 1.6}s infinite` }} />
            ))}
        </div>
    )
}

/* ════════════════════════════════════════
   ✦ HOLOGRAPHIC EFFECT
════════════════════════════════════════ */
function HolographicEffect() {
    const sparkles = [
        { x: '12%', y: '10%', s: 0.7, d: '0s', dur: '2.1s' },
        { x: '80%', y: '7%', s: 0.5, d: '.4s', dur: '1.8s' },
        { x: '66%', y: '23%', s: 0.9, d: '.8s', dur: '2.4s' },
        { x: '23%', y: '36%', s: 0.6, d: '1.2s', dur: '1.9s' },
        { x: '88%', y: '43%', s: 0.8, d: '.2s', dur: '2.2s' },
        { x: '8%', y: '58%', s: 0.5, d: '.6s', dur: '1.7s' },
        { x: '53%', y: '53%', s: 1.0, d: '1.0s', dur: '2.6s' },
        { x: '38%', y: '70%', s: 0.7, d: '.3s', dur: '2.0s' },
        { x: '76%', y: '78%', s: 0.6, d: '.9s', dur: '1.8s' },
        { x: '18%', y: '86%', s: 0.8, d: '1.4s', dur: '2.3s' },
        { x: '58%', y: '88%', s: 0.5, d: '.5s', dur: '1.6s' },
        { x: '46%', y: '16%', s: 0.9, d: '1.7s', dur: '2.5s' },
    ]

    return (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', borderRadius: 'inherit' }}>
            <style>{`
        @keyframes holo-shine {
          0%   { background-position: 0% 50%;   opacity: .5; }
          50%  { background-position: 100% 50%; opacity: .82; }
          100% { background-position: 0% 50%;   opacity: .5; }
        }
        @keyframes holo-sparkle {
          0%,100% { opacity:0; transform:scale(0); }
          50%     { opacity:1; transform:scale(1); }
        }
        @keyframes holo-scan {
          0%   { transform:translateY(-100%); opacity:0; }
          10%  { opacity:.6; }
          90%  { opacity:.6; }
          100% { transform:translateY(350%); opacity:0; }
        }
        @keyframes holo-border {
          0%   { border-color:rgba(168,85,247,.55);  box-shadow:0 0 18px rgba(168,85,247,.4),  inset 0 0 12px rgba(168,85,247,.08); }
          25%  { border-color:rgba(59,130,246,.6);   box-shadow:0 0 22px rgba(59,130,246,.45), inset 0 0 14px rgba(59,130,246,.1); }
          50%  { border-color:rgba(34,211,238,.55);  box-shadow:0 0 26px rgba(34,211,238,.5),  inset 0 0 16px rgba(34,211,238,.1); }
          75%  { border-color:rgba(16,185,129,.5);   box-shadow:0 0 22px rgba(16,185,129,.45), inset 0 0 14px rgba(16,185,129,.08); }
          100% { border-color:rgba(168,85,247,.55);  box-shadow:0 0 18px rgba(168,85,247,.4),  inset 0 0 12px rgba(168,85,247,.08); }
        }
        @keyframes holo-rgb {
          0%   { filter:hue-rotate(0deg); }
          100% { filter:hue-rotate(360deg); }
        }
      `}</style>

            {/* Rainbow gradient — main shine */}
            <div style={{
                position: 'absolute', inset: 0,
                background: `linear-gradient(125deg,
                    rgba(168,85,247,.2) 0%,
                    rgba(59,130,246,.24) 15%,
                    rgba(34,211,238,.22) 30%,
                    rgba(16,185,129,.2)  45%,
                    rgba(234,179,8,.22)  60%,
                    rgba(239,68,68,.2)   75%,
                    rgba(168,85,247,.24) 90%,
                    rgba(59,130,246,.2)  100%
                )`,
                backgroundSize: '300% 300%',
                animation: 'holo-shine 4s ease-in-out infinite',
                mixBlendMode: 'screen',
            }} />

            {/* Prismatic foil texture */}
            <div style={{
                position: 'absolute', inset: 0,
                background: `
                    repeating-linear-gradient(60deg, transparent, transparent 8px, rgba(255,255,255,.025) 8px, rgba(255,255,255,.025) 9px),
                    repeating-linear-gradient(-60deg, transparent, transparent 8px, rgba(255,255,255,.018) 8px, rgba(255,255,255,.018) 9px)
                `,
                mixBlendMode: 'overlay',
            }} />

            {/* Scan line sweep */}
            <div style={{
                position: 'absolute', left: 0, right: 0, height: '28%',
                background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,.07), transparent)',
                animation: 'holo-scan 5s ease-in-out infinite',
            }} />

            {/* Sparkles */}
            {sparkles.map((s, i) => (
                <div key={i} style={{
                    position: 'absolute', left: s.x, top: s.y,
                    width: `${6 * s.s}px`, height: `${6 * s.s}px`,
                    borderRadius: '50%',
                    background: 'white',
                    boxShadow: '0 0 6px 2px rgba(255,255,255,.85)',
                    animation: `holo-sparkle ${s.dur} ${s.d} ease-in-out infinite`,
                    transform: 'scale(0)',
                }} />
            ))}

            {/* Edge vignette */}
            <div style={{
                position: 'absolute', inset: 0,
                background: 'radial-gradient(ellipse at 50% 50%, transparent 58%, rgba(168,85,247,.14) 100%)',
                mixBlendMode: 'screen',
            }} />
        </div>
    )
}

/* ════════════════════════════════════════
   👑 GOLD CROWN EFFECT
════════════════════════════════════════ */
function GoldCrownEffect() {
    const particles = Array.from({ length: 32 }, (_, i) => ({
        id: i,
        x: 2 + (i * 3.1) % 96,
        startY: 85 + (i % 4) * 4,
        size: 2.5 + (i % 5) * 1.2,
        dur: 1.6 + (i % 5) * 0.4,
        delay: (i * 0.19) % 2.4,
        color: i % 4 === 0 ? '#fff7ed' : i % 4 === 1 ? '#fbbf24' : i % 4 === 2 ? '#f59e0b' : '#fde68a',
        rise: 45 + (i % 6) * 18,
        drift: ((i % 3) - 1) * 14,
    }))
    const diamonds = Array.from({ length: 14 }, (_, i) => ({
        id: i,
        x: 5 + (i * 7) % 90,
        y: 5 + (i * 11) % 85,
        size: 4 + (i % 3) * 3,
        dur: 1.8 + (i % 4) * 0.55,
        delay: (i * 0.28) % 2.8,
        rot: i % 2 === 0 ? 45 : 22,
        color: i % 3 === 0 ? '#fbbf24' : i % 3 === 1 ? '#f59e0b' : '#fde68a',
    }))
    const rays = Array.from({ length: 8 }, (_, i) => ({
        id: i,
        angle: i * 45,
        dur: 3.2 + (i % 3) * 0.8,
        delay: i * 0.3,
    }))

    return (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', borderRadius: 'inherit' }}>
            <style>{`
        @keyframes gc-particle {
          0%   { opacity: 0; transform: translate(0, 0) scale(0.4); }
          15%  { opacity: 1; transform: translate(var(--dx), calc(var(--rise) * -0.3)) scale(1); }
          70%  { opacity: 0.8; }
          100% { opacity: 0; transform: translate(var(--dx), calc(var(--rise) * -1)) scale(0.2); }
        }
        @keyframes gc-diamond {
          0%,100% { opacity: 0; transform: scale(0) rotate(var(--rot)); }
          40%     { opacity: 1; transform: scale(1) rotate(calc(var(--rot) + 180deg)); }
        }
        @keyframes gc-ray {
          0%,100% { opacity: 0; transform: scaleY(0) rotate(var(--angle)); }
          30%,70% { opacity: 0.35; transform: scaleY(1) rotate(var(--angle)); }
        }
        @keyframes gc-crown-pulse {
          0%,100% { opacity: 0.55; transform: translateX(-50%) scale(1); filter: drop-shadow(0 0 8px #f59e0b); }
          50%     { opacity: 1;    transform: translateX(-50%) scale(1.12); filter: drop-shadow(0 0 22px #fbbf24) drop-shadow(0 0 40px #f59e0b); }
        }
        @keyframes gc-glow-pulse {
          0%,100% { opacity: 0.35; }
          50%     { opacity: 0.75; }
        }
        @keyframes gc-shimmer {
          0%   { transform: translateX(-160%) skewX(-14deg); }
          100% { transform: translateX(260%) skewX(-14deg); }
        }
        @keyframes gc-border-glow {
          0%,100% { opacity: 0.5; }
          50%     { opacity: 1; }
        }
      `}</style>

            {/* Deep gold ambient base */}
            <div style={{
                position: 'absolute', inset: 0,
                background: 'radial-gradient(ellipse 90% 60% at 50% 100%, rgba(245,158,11,0.35) 0%, rgba(251,191,36,0.12) 45%, transparent 75%)',
            }} />
            <div style={{
                position: 'absolute', inset: 0,
                background: 'radial-gradient(ellipse 60% 40% at 50% 20%, rgba(253,230,138,0.18) 0%, transparent 60%)',
                animation: 'gc-glow-pulse 2.8s ease-in-out infinite',
            }} />

            {/* Crown rays radiating from top-center */}
            {rays.map(r => (
                <div key={r.id} style={{
                    position: 'absolute',
                    top: '5%', left: '50%',
                    width: '2px', height: '42%',
                    background: 'linear-gradient(to bottom, rgba(253,230,138,0.7), transparent)',
                    transformOrigin: 'top center',
                    // @ts-ignore
                    '--angle': `${r.angle}deg`,
                    animation: `gc-ray ${r.dur}s ${r.delay}s ease-in-out infinite`,
                    opacity: 0,
                }} />
            ))}

            {/* Crown SVG icon at top center */}
            <div style={{
                position: 'absolute',
                top: '4px', left: '50%',
                fontSize: '22px',
                lineHeight: 1,
                animation: 'gc-crown-pulse 2.2s ease-in-out infinite',
                transformOrigin: 'bottom center',
                zIndex: 5,
            }}>👑</div>

            {/* Rising gold particles */}
            {particles.map(p => (
                <div key={p.id} style={{
                    position: 'absolute',
                    left: `${p.x}%`,
                    top: `${p.startY}%`,
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    borderRadius: '50%',
                    background: p.color,
                    boxShadow: `0 0 ${p.size * 3}px ${p.color}, 0 0 ${p.size * 6}px rgba(245,158,11,0.6)`,
                    // @ts-ignore
                    '--rise': `${p.rise}px`,
                    '--dx': `${p.drift}px`,
                    animation: `gc-particle ${p.dur}s ${p.delay}s ease-out infinite`,
                    opacity: 0,
                }} />
            ))}

            {/* Sparkling diamond shapes */}
            {diamonds.map(d => (
                <div key={d.id} style={{
                    position: 'absolute',
                    left: `${d.x}%`,
                    top: `${d.y}%`,
                    width: `${d.size}px`,
                    height: `${d.size}px`,
                    background: d.color,
                    boxShadow: `0 0 ${d.size * 2}px ${d.color}, 0 0 ${d.size * 4}px rgba(251,191,36,0.5)`,
                    // @ts-ignore
                    '--rot': `${d.rot}deg`,
                    animation: `gc-diamond ${d.dur}s ${d.delay}s ease-in-out infinite`,
                    opacity: 0,
                }} />
            ))}

            {/* Sweeping gold shimmer */}
            <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(108deg, transparent 30%, rgba(253,230,138,0.28) 50%, rgba(251,191,36,0.12) 55%, transparent 70%)',
                animation: 'gc-shimmer 2.6s ease-in-out infinite',
                animationDelay: '0.5s',
            }} />
            <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(108deg, transparent 30%, rgba(253,230,138,0.18) 50%, transparent 70%)',
                animation: 'gc-shimmer 2.6s ease-in-out infinite',
                animationDelay: '1.8s',
            }} />

            {/* Gold foil texture overlay */}
            <div style={{
                position: 'absolute', inset: 0,
                background: `
                    repeating-linear-gradient(65deg, transparent, transparent 10px, rgba(251,191,36,0.04) 10px, rgba(251,191,36,0.04) 11px),
                    repeating-linear-gradient(-65deg, transparent, transparent 10px, rgba(245,158,11,0.03) 10px, rgba(245,158,11,0.03) 11px)
                `,
                mixBlendMode: 'overlay',
            }} />

            {/* Glowing border */}
            <div style={{
                position: 'absolute', inset: 0, borderRadius: 'inherit',
                boxShadow: 'inset 0 0 0 1.5px rgba(251,191,36,0.75), inset 0 0 20px rgba(245,158,11,0.12)',
                animation: 'gc-border-glow 2s ease-in-out infinite',
            }} />
        </div>
    )
}

function getCardBg(player: Player & { card_template_url?: string }) {
    if (player.card_template_url) return player.card_template_url
    return player.is_special ? '/cards/card_toty.png' : '/cards/card_ucl.png'
}

function getEffectType(player: Player & { effect_type?: string; is_special?: boolean }) {
    if (player.effect_type && player.effect_type !== 'none') return player.effect_type
    if (player.is_special) return 'fire'
    return 'none'
}



/* ════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════ */
export default function PlayerCard({ player, onClick, selected, size = 'md' }: Props) {
    const [flipped, setFlipped] = useState(false)
    const [statsVis, setStatsVis] = useState(false)

    const avg = Math.round((player.shot + player.pass + player.pace + player.dri + player.def + player.fiz) / 6)

    const dims = { sm: [150, 210], md: [210, 294], lg: [270, 378] }[size]
    const [w, h] = dims
    const avatarSz = { sm: 74, md: 116, lg: 152 }[size]

    const handleClick = () => {
        if (!flipped) {
            setFlipped(true)
            setTimeout(() => setStatsVis(true), 480)
        } else {
            setFlipped(false); setStatsVis(false)
        }
        onClick?.()
    }

    const accent = player.theme_color && player.theme_color !== '#f59e0b' ? player.theme_color : '#f59e0b'
    const effectType = getEffectType(player)

    const isLightning = effectType === 'lightning'
    const isFire = effectType === 'fire'
    const isHolo = effectType === 'holographic'
    const isCrown = effectType === 'crown'

    const cardShadow = isLightning
        ? `0 0 0 1.5px rgba(140,160,255,0.8), 0 0 40px rgba(80,100,255,0.55), 0 0 80px rgba(100,120,255,0.2), 0 24px 60px rgba(0,0,0,0.85)`
        : isFire
            ? `0 0 0 1.5px #f59e0b, 0 0 32px rgba(239,68,68,0.55), 0 0 64px rgba(245,158,11,0.25), 0 24px 60px rgba(0,0,0,0.85)`
            : isHolo
                ? `0 0 0 1.5px rgba(168,85,247,0.7), 0 0 32px rgba(168,85,247,0.35), 0 24px 60px rgba(0,0,0,0.85)`
                : isCrown
                    ? `0 0 0 2px rgba(251,191,36,0.9), 0 0 40px rgba(245,158,11,0.65), 0 0 80px rgba(251,191,36,0.3), 0 24px 60px rgba(0,0,0,0.85)`
                    : selected
                        ? `0 0 0 2px ${accent}, 0 0 32px ${accent}55, 0 20px 60px rgba(0,0,0,0.85)`
                        : `0 20px 60px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,255,255,0.04)`

    const effectIcon = isLightning ? '⚡' : isFire ? '🔥' : isHolo ? '✦' : isCrown ? '👑' : null

    const holoCardStyle = isHolo ? {
        animation: 'holo-border 4s linear infinite',
        border: '1px solid rgba(168,85,247,.55)',
    } : isCrown ? {
        animation: 'gc-border-glow 2s ease-in-out infinite',
        border: '1px solid rgba(251,191,36,0.75)',
    } : {}

    return (
        <div style={{ width: w, height: h, perspective: '1200px', cursor: 'pointer', flexShrink: 0 }} onClick={handleClick}>
            <motion.div
                style={{ width: '100%', height: '100%', position: 'relative', transformStyle: 'preserve-3d' }}
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ duration: 0.65, ease: [0.4, 0, 0.2, 1] }}
                whileHover={!flipped ? { y: -10, scale: 1.04 } : {}}
            >
                {/* ══ FRONT ══ */}
                <div style={{
                    position: 'absolute', inset: 0,
                    backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                    borderRadius: '16px', overflow: 'hidden',
                    boxShadow: cardShadow,
                    ...holoCardStyle,
                }}>
                    <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${getCardBg(player)})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                    <div style={{ position: 'absolute', inset: 0, background: isLightning ? 'linear-gradient(160deg, rgba(80,100,255,0.1) 0%, transparent 40%, rgba(0,0,0,0.3) 100%)' : isHolo ? 'linear-gradient(160deg, rgba(168,85,247,0.08) 0%, transparent 40%, rgba(0,0,0,0.3) 100%)' : isCrown ? 'linear-gradient(160deg, rgba(253,230,138,0.15) 0%, rgba(245,158,11,0.06) 40%, rgba(0,0,0,0.25) 100%)' : `linear-gradient(160deg, ${accent}12 0%, transparent 40%, rgba(0,0,0,0.3) 100%)` }} />

                    <div style={{ position: 'relative', zIndex: 2, padding: size === 'sm' ? '10px' : size === 'md' ? '13px' : '16px', height: '100%', display: 'flex', flexDirection: 'column' }}>
                        {/* OVR */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', borderRadius: '9px', padding: size === 'sm' ? '4px 7px' : '5px 10px', border: isLightning ? '1px solid rgba(140,160,255,0.4)' : isHolo ? '1px solid rgba(168,85,247,0.4)' : isCrown ? '1px solid rgba(251,191,36,0.6)' : `1px solid ${accent}44` }}>
                                <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: size === 'sm' ? '28px' : size === 'md' ? '36px' : '44px', fontWeight: 900, lineHeight: 1, color: '#fff', textShadow: isLightning ? '0 0 16px rgba(140,160,255,1), 0 2px 4px rgba(0,0,0,0.95), 0 0 40px rgba(100,120,255,0.9)' : isHolo ? '0 0 16px rgba(168,85,247,.9), 0 2px 4px rgba(0,0,0,0.95), 0 0 40px rgba(168,85,247,.6)' : isCrown ? '0 0 16px rgba(253,230,138,1), 0 2px 4px rgba(0,0,0,0.95), 0 0 40px rgba(251,191,36,0.9)' : `0 0 16px ${accent}, 0 2px 4px rgba(0,0,0,0.95), 0 0 40px ${accent}99`, letterSpacing: '-0.5px' }}>{avg}</div>
                                <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: size === 'sm' ? '8px' : '10px', fontWeight: 800, color: isLightning ? '#a0b4ff' : isHolo ? '#c4b5fd' : isCrown ? '#fbbf24' : accent, textShadow: '0 1px 4px rgba(0,0,0,0.95)', letterSpacing: '0.2em', marginTop: '2px', textTransform: 'uppercase' }}>{player.position || 'MID'}</div>
                            </div>
                            {effectIcon && (
                                <motion.div
                                    animate={isHolo
                                        ? { rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] }
                                        : isLightning
                                            ? { rotate: [0, 5, -5, 0], scale: [1, 1.25, 1] }
                                            : isCrown
                                                ? { y: [0, -5, 0], scale: [1, 1.18, 1], rotate: [-8, 8, -8] }
                                                : { rotate: [0, 12, -12, 0], scale: [1, 1.25, 1] }}
                                    transition={{ duration: isHolo ? 2.4 : isLightning ? 0.8 : isCrown ? 2.0 : 1.6, repeat: Infinity }}
                                    style={{ fontSize: size === 'sm' ? '16px' : size === 'md' ? '22px' : '26px', filter: isLightning ? 'drop-shadow(0 0 10px #a0b4ff) drop-shadow(0 0 20px #6080ff)' : isHolo ? 'drop-shadow(0 0 10px #c4b5fd) drop-shadow(0 0 20px #a855f7)' : isCrown ? 'drop-shadow(0 0 12px #fbbf24) drop-shadow(0 0 24px #f59e0b)' : 'drop-shadow(0 0 10px #f59e0b) drop-shadow(0 0 20px #ef4444)' }}
                                >{effectIcon}</motion.div>
                            )}
                        </div>

                        {/* Avatar */}
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '6px 0 4px' }}>
                            {player.photo_url ? (
                                <img src={player.photo_url} alt={player.name} style={{ width: `${avatarSz}px`, height: `${avatarSz}px`, borderRadius: '50%', objectFit: 'cover', border: isLightning ? '2.5px solid rgba(140,160,255,0.8)' : isHolo ? '2.5px solid rgba(168,85,247,0.8)' : isCrown ? '2.5px solid rgba(251,191,36,0.9)' : `2.5px solid ${isFire ? '#f59e0b' : accent + '99'}`, boxShadow: isLightning ? '0 0 0 2px rgba(80,100,255,0.3), 0 0 30px rgba(100,120,255,0.5), 0 8px 24px rgba(0,0,0,0.7)' : isFire ? '0 0 0 2px rgba(239,68,68,0.45), 0 0 30px rgba(245,158,11,0.55), 0 8px 24px rgba(0,0,0,0.7)' : isHolo ? '0 0 0 2px rgba(168,85,247,0.3), 0 0 30px rgba(168,85,247,0.45), 0 8px 24px rgba(0,0,0,0.7)' : isCrown ? '0 0 0 3px rgba(245,158,11,0.4), 0 0 32px rgba(251,191,36,0.6), 0 8px 24px rgba(0,0,0,0.7)' : `0 0 24px ${accent}44, 0 8px 24px rgba(0,0,0,0.6)` }} />
                            ) : (
                                <div style={{ width: `${avatarSz}px`, height: `${avatarSz}px`, borderRadius: '50%', background: isLightning ? 'radial-gradient(circle, rgba(80,100,255,0.2), rgba(80,100,255,0.05))' : isHolo ? 'radial-gradient(circle, rgba(168,85,247,0.2), rgba(168,85,247,0.05))' : isCrown ? 'radial-gradient(circle, rgba(251,191,36,0.25), rgba(245,158,11,0.06))' : `radial-gradient(circle, ${accent}28, ${accent}08)`, border: isLightning ? '2.5px solid rgba(140,160,255,0.6)' : isHolo ? '2.5px solid rgba(168,85,247,0.6)' : isCrown ? '2.5px solid rgba(251,191,36,0.75)' : `2.5px solid ${accent}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size === 'sm' ? '28px' : size === 'md' ? '44px' : '58px', boxShadow: isLightning ? '0 0 24px rgba(80,100,255,0.4)' : isHolo ? '0 0 24px rgba(168,85,247,0.4)' : isCrown ? '0 0 28px rgba(251,191,36,0.55)' : `0 0 24px ${accent}33` }}>⚽</div>
                            )}
                        </div>

                        {/* Name */}
                        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: size === 'sm' ? '9px' : size === 'md' ? '12px' : '13px', fontWeight: 800, letterSpacing: '0.16em', textAlign: 'center', color: '#fff', textShadow: '0 1px 0 rgba(0,0,0,1), 0 2px 8px rgba(0,0,0,1)', textTransform: 'uppercase', marginBottom: '5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', borderRadius: '5px', padding: '2px 8px' }}>{player.name}</div>

                        {/* Divider */}
                        <div style={{ height: '1px', background: isLightning ? 'linear-gradient(90deg, transparent, rgba(140,160,255,0.7), transparent)' : isHolo ? 'linear-gradient(90deg, transparent, rgba(168,85,247,.5), rgba(59,130,246,.5), rgba(34,211,238,.5), transparent)' : isCrown ? 'linear-gradient(90deg, transparent, rgba(253,230,138,0.8), rgba(251,191,36,0.6), rgba(253,230,138,0.8), transparent)' : `linear-gradient(90deg, transparent, ${accent}66, transparent)`, marginBottom: '5px' }} />

                        {/* Stats */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '2px', background: 'rgba(0,0,0,0.62)', backdropFilter: 'blur(10px)', borderRadius: '9px', padding: size === 'sm' ? '5px 4px' : size === 'md' ? '7px 6px' : '9px 8px', border: '1px solid rgba(255,255,255,0.09)' }}>
                            {STATS.map(({ key, label }) => (
                                <div key={key} style={{ textAlign: 'center' }}>
                                    <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: size === 'sm' ? '12px' : size === 'md' ? '15px' : '18px', fontWeight: 900, color: '#fff', lineHeight: 1, textShadow: isLightning ? `0 0 12px rgba(140,160,255,0.9), 0 1px 3px rgba(0,0,0,0.95)` : isHolo ? `0 0 12px rgba(168,85,247,0.8), 0 1px 3px rgba(0,0,0,0.95)` : `0 0 12px ${getStatColor(player[key])}, 0 1px 3px rgba(0,0,0,0.95), 0 0 24px ${getStatColor(player[key])}99` }}>{player[key]}</div>
                                    <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '7px', fontWeight: 800, color: 'rgba(255,255,255,0.72)', letterSpacing: '0.05em', marginTop: '1px', textShadow: '0 1px 3px rgba(0,0,0,0.95)' }}>{label}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {isFire && <FireEffect accent={accent} />}
                    {isLightning && <LightningEffect />}
                    {isHolo && <HolographicEffect />}
                    {isCrown && <GoldCrownEffect />}
                </div>

                {/* ══ BACK ══ */}
                <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderRadius: '16px', overflow: 'hidden', background: 'linear-gradient(160deg, #0d1520 0%, #080c14 100%)', border: isLightning ? '1px solid rgba(140,160,255,0.3)' : isHolo ? '1px solid rgba(168,85,247,0.3)' : isCrown ? '1px solid rgba(251,191,36,0.45)' : `1px solid ${accent}33`, boxShadow: isLightning ? `0 0 32px rgba(80,100,255,0.2), 0 20px 60px rgba(0,0,0,0.9)` : isHolo ? `0 0 32px rgba(168,85,247,0.2), 0 20px 60px rgba(0,0,0,0.9)` : isCrown ? `0 0 32px rgba(251,191,36,0.22), 0 20px 60px rgba(0,0,0,0.9)` : `0 0 32px ${accent}18, 0 20px 60px rgba(0,0,0,0.9)` }}>
                    <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${getCardBg(player)})`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.1 }} />
                    <div style={{ position: 'relative', zIndex: 2, padding: size === 'sm' ? '10px' : '14px', height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                            {player.photo_url ? (
                                <img src={player.photo_url} alt={player.name} style={{ width: size === 'sm' ? '44px' : '64px', height: size === 'sm' ? '44px' : '64px', borderRadius: '50%', objectFit: 'cover', border: isLightning ? '2px solid rgba(140,160,255,0.8)' : isHolo ? '2px solid rgba(168,85,247,0.8)' : isCrown ? '2px solid rgba(251,191,36,0.85)' : `2px solid ${accent}`, margin: '0 auto 7px', display: 'block', boxShadow: isLightning ? '0 0 22px rgba(100,120,255,0.6)' : isHolo ? '0 0 22px rgba(168,85,247,0.55)' : isCrown ? '0 0 22px rgba(251,191,36,0.6)' : `0 0 22px ${accent}55` }} />
                            ) : (
                                <div style={{ width: size === 'sm' ? '44px' : '64px', height: size === 'sm' ? '44px' : '64px', borderRadius: '50%', background: isLightning ? 'rgba(80,100,255,0.18)' : isHolo ? 'rgba(168,85,247,0.18)' : isCrown ? 'rgba(251,191,36,0.18)' : `${accent}18`, border: isLightning ? '2px solid rgba(140,160,255,0.8)' : isHolo ? '2px solid rgba(168,85,247,0.8)' : isCrown ? '2px solid rgba(251,191,36,0.75)' : `2px solid ${accent}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px', margin: '0 auto 7px', boxShadow: isLightning ? '0 0 22px rgba(100,120,255,0.5)' : isHolo ? '0 0 22px rgba(168,85,247,0.5)' : isCrown ? '0 0 22px rgba(251,191,36,0.5)' : `0 0 22px ${accent}55` }}>⚽</div>
                            )}
                            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: size === 'sm' ? '11px' : '13px', fontWeight: 800, color: '#f1f5f9', letterSpacing: '0.12em' }}>{player.name}</div>
                            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '10px', fontWeight: 700, color: isLightning ? '#a0b4ff' : isHolo ? '#c4b5fd' : isCrown ? '#fbbf24' : accent, marginTop: '2px', letterSpacing: '0.1em' }}>{player.position} · OVR {avg}</div>
                        </div>

                        <div style={{ height: '1px', background: isLightning ? 'linear-gradient(90deg, transparent, rgba(140,160,255,0.7), transparent)' : isHolo ? 'linear-gradient(90deg, transparent, rgba(168,85,247,.5), rgba(59,130,246,.5), rgba(34,211,238,.5), transparent)' : isCrown ? 'linear-gradient(90deg, transparent, rgba(253,230,138,0.8), rgba(251,191,36,0.6), rgba(253,230,138,0.8), transparent)' : `linear-gradient(90deg, transparent, ${accent}66, transparent)`, marginBottom: '10px' }} />

                        <div style={{ flex: 1 }}>
                            {STATS.map(({ key, label }, i) => (
                                <StatBar key={key} label={label} value={player[key]} delay={statsVis ? i * 75 : 9999} />
                            ))}
                        </div>

                        {effectType !== 'none' && (
                            <motion.div
                                initial={{ opacity: 0, y: 8 }} animate={statsVis ? { opacity: 1, y: 0 } : {}}
                                transition={{ delay: 0.55 }}
                                style={{ textAlign: 'center', marginTop: '8px', padding: '5px 12px', borderRadius: '999px', background: isLightning ? 'linear-gradient(90deg, rgba(80,100,255,0.2), rgba(140,160,255,0.3), rgba(80,100,255,0.2))' : isHolo ? 'linear-gradient(90deg, rgba(168,85,247,0.2), rgba(59,130,246,0.25), rgba(34,211,238,0.2), rgba(168,85,247,0.2))' : isCrown ? 'linear-gradient(90deg, rgba(253,230,138,0.15), rgba(245,158,11,0.3), rgba(253,230,138,0.15))' : 'linear-gradient(90deg, rgba(239,68,68,0.2), rgba(245,158,11,0.3), rgba(239,68,68,0.2))', border: isLightning ? '1px solid rgba(140,160,255,0.55)' : isHolo ? '1px solid rgba(168,85,247,0.55)' : isCrown ? '1px solid rgba(251,191,36,0.65)' : '1px solid rgba(245,158,11,0.55)', fontFamily: "'Barlow Condensed', sans-serif", fontSize: '10px', fontWeight: 800, color: isLightning ? '#a0b4ff' : isHolo ? '#c4b5fd' : isCrown ? '#fde68a' : '#f59e0b', letterSpacing: '0.12em' }}
                            >{isLightning ? '⚡ YILDIRIM' : isHolo ? '✦ HOLOGRAFİK' : isCrown ? '👑 KRAL OYUNCU' : '🔥 ÖZEL OYUNCU'}</motion.div>
                        )}
                        <div style={{ textAlign: 'center', marginTop: '5px', fontSize: '8px', color: 'rgba(241,245,249,0.2)', fontFamily: "'Barlow Condensed', sans-serif" }}>KAPAT</div>
                    </div>
                    {isFire && <FireEffect accent={accent} />}
                    {isLightning && <LightningEffect />}
                    {isHolo && <HolographicEffect />}
                    {isCrown && <GoldCrownEffect />}
                </div>
            </motion.div>
        </div>
    )
}