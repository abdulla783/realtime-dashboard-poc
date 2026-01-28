import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Real-time Dashboard',
  description: 'D3 Heatmaps and Chat with WebSockets',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
