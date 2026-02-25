import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/ui/Navbar'
import Sidebar from '@/components/ui/Sidebar'

export const metadata: Metadata = {
  title: 'HaliSaha — 7v7 Futbol Platformu',
  description: 'Halı saha yönetim ve oyuncu rating platformu',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>
        {/* Ambient background — rendered via CSS body::after pseudo */}
        <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden />

        <Navbar />

        <div className="flex min-h-[calc(100vh-64px)] relative z-10">
          <Sidebar />
          <main className="flex-1 p-5 md:p-7 lg:p-9 overflow-y-auto min-w-0">
            {children}
          </main>
        </div>

        {/* Footer */}
        <footer
          className="relative z-10 px-8 py-4 flex items-center justify-between"
          style={{
            background: 'rgba(8,12,20,0.8)',
            borderTop: '1px solid var(--border)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <span style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: '14px',
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: 'var(--gold)',
          }}>
            ⚽ HALISAHA
          </span>
          <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>
            © 2025 HaliSaha Platform
          </span>
          <span style={{
            fontSize: '11px',
            fontWeight: 700,
            padding: '3px 10px',
            borderRadius: '4px',
            fontFamily: "'Barlow Condensed', sans-serif",
            letterSpacing: '0.08em',
            background: 'rgba(245,158,11,0.08)',
            color: 'var(--gold)',
            border: '1px solid rgba(245,158,11,0.2)',
          }}>v1.0</span>
        </footer>
      </body>
    </html>
  )
}