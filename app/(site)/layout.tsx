import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google'

import './site.css'

const display = Space_Grotesk({ subsets: ['latin'], weight: ['500', '600'], variable: '--font-space-grotesk', display: 'swap' })
const sans = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-inter', display: 'swap' })
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-jetbrains-mono', display: 'swap' })

export const metadata = {
  title: 'Notchage: a notch for your AI coding agents',
  description:
    'A small notch at the top of your Windows screen that shows Claude Code and Codex usage limits, lists running agent sessions, and says the session name when one finishes.',
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en' className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
