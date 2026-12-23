import type { UsageWindow } from '@/app/types'

const SIZE = 30
const STROKE = 3.5
const R = (SIZE - STROKE) / 2
const C = 2 * Math.PI * R

interface Props {
  window: UsageWindow | null
  stale: boolean
}

export default function Ring({ window: w, stale }: Props) {
  const pct = w ? Math.min(Math.max(w.percent, 0), 100) : 0
  return (
    <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className={stale ? 'opacity-40' : ''} aria-hidden='true'>
      <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill='none' stroke='#ffffff1f' strokeWidth={STROKE} />
      {w && (
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill='none'
          stroke={pct >= 80 ? '#fbbf24' : '#d97757'}
          strokeWidth={STROKE}
          strokeLinecap='round'
          strokeDasharray={`${(pct / 100) * C} ${C}`}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      )}
      <text x='50%' y='50%' textAnchor='middle' dominantBaseline='central' fontSize='9' fontWeight='600' fill='white'>
        {w ? Math.round(pct) : '–'}
      </text>
    </svg>
  )
}
