import type { ReactNode } from 'react'

// One small stroke icon set for the notch, so every control has a drawn icon instead of a text glyph.
function Icon({ children, size = 13 }: { children: ReactNode; size?: number }) {
  return (
    <svg width={size} height={size} viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true' className='shrink-0'>
      {children}
    </svg>
  )
}

export function TimerIcon() {
  return (
    <Icon>
      <circle cx='8' cy='9' r='5.5' />
      <path d='M8 6.5V9l1.5 1.5M6.5 1.5h3' />
    </Icon>
  )
}

export function UsageIcon() {
  return (
    <Icon>
      <path d='M3 13V9M8 13V3M13 13V6.5' />
    </Icon>
  )
}

export function GearIcon() {
  return (
    <Icon>
      <circle cx='8' cy='8' r='2' />
      <path d='M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4' />
    </Icon>
  )
}

export function BackIcon() {
  return (
    <Icon size={12}>
      <path d='M10 3.5 5.5 8l4.5 4.5' />
    </Icon>
  )
}

export function CloseIcon() {
  return (
    <Icon size={11}>
      <path d='m4 4 8 8M12 4l-8 8' />
    </Icon>
  )
}
