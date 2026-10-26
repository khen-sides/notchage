interface Props {
  size?: number
  busy?: boolean
}

// shortcut: the Claude Code mascot redrawn on a 16x10 pixel grid by eye, swap in the official SVG if exact branding matters.
// Parts are separate shapes so globals.css can animate them: eyes blink, legs march and arms flap while busy.
export default function ClaudeLogo({ size = 22, busy = false }: Props) {
  return (
    <svg
      width={size}
      height={(size * 10) / 16}
      viewBox='0 0 16 10'
      className='claude-logo'
      data-busy={busy}
      fill='#D97757'
      aria-hidden='true'
    >
      <path d='M2 0h12v8H2z' />
      <path className='arm arm-l' d='M0 4h2v2H0z' />
      <path className='arm arm-r' d='M14 4h2v2h-2z' />
      <path className='eye' fill='black' d='M4 2h1v2H4z' />
      <path className='eye' fill='black' d='M11 2h1v2h-1z' />
      <path className='leg leg-a' d='M3 8h1v2H3z' />
      <path className='leg leg-b' d='M5 8h1v2H5z' />
      <path className='leg leg-b' d='M10 8h1v2h-1z' />
      <path className='leg leg-a' d='M12 8h1v2h-1z' />
    </svg>
  )
}
