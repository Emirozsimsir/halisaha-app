import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/ui/Navbar'

export const metadata: Metadata = {
  title: 'Halı Saha | 7v7 Futbol',
  description: 'Halı saha yönetim platformu',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;600;700&family=Orbitron:wght@700;900&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-[#0a0f1a] min-h-screen">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  )
}