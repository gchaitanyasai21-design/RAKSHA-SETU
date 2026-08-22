import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'RAKSHA-SETU | Empowering Safety, Enabling Response',
  description: 'AI-powered unified emergency & community safety platform for India. Connecting citizens, emergency services, and community resources for faster response times and better outcomes.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-slate-950 text-slate-50 min-h-screen antialiased`}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            className: 'glass-card',
            style: {
              background: 'rgba(15, 23, 42, 0.9)',
              color: '#f8fafc',
              border: '1px solid rgba(51, 65, 85, 0.5)',
            },
          }}
        />
      </body>
    </html>
  )
}
