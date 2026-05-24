import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
  title: 'PRÉDICT CI',
  description: 'Marché de prédictions — Côte d\'Ivoire',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#0B0C14',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className="bg-bg text-text">
        <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col">
          {children}
        </div>
      </body>
    </html>
  )
}
