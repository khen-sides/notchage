import { useId } from 'react'

interface Props {
  size?: number
  busy?: boolean
}

// shortcut: a hand-drawn cloud with a ">_" prompt in the spirit of the Codex icon, swap in the official SVG if exact branding matters.
// Lavender to blue gradient with a white prompt. The underscore blinks while a session is busy (see globals.css).
export default function CodexLogo({ size = 22, busy = false }: Props) {
  const gradient = `codex-${useId().replace(/:/g, '')}`
  return (
    <svg width={size} height={(size * 10) / 16} viewBox='0 0 16 10' className='codex-logo' data-busy={busy} aria-hidden='true'>
      <defs>
        <linearGradient id={gradient} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='#b4a5ff' />
          <stop offset='0.5' stopColor='#7a9dff' />
          <stop offset='1' stopColor='#3d4bff' />
        </linearGradient>
      </defs>
      <g fill={`url(#${gradient})`}>
        <circle cx='4.5' cy='6' r='3.5' />
        <circle cx='8' cy='4.2' r='4.2' />
        <circle cx='11.8' cy='6' r='3.7' />
        <rect x='4.5' y='6' width='7.3' height='3.5' />
      </g>
      <polyline points='5.2,3.6 7.2,5.4 5.2,7.2' fill='none' stroke='#ffffff' strokeWidth='1.1' strokeLinecap='round' strokeLinejoin='round' />
      <line className='cursor' x1='8.4' y1='7.4' x2='10.6' y2='7.4' stroke='#ffffff' strokeWidth='1.1' strokeLinecap='round' />
    </svg>
  )
}
