import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'EngageFlow - LinkedIn Engagement Hub',
  description: 'Discover and engage with high-value LinkedIn content from influencers and trending topics',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
