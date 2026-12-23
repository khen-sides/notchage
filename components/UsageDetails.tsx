import { formatReset } from '@/app/format'
import type { NotchState, UsageWindow } from '@/app/types'

interface Props {
  usage: NotchState['usage']
  error: string | null
  now: number
}

interface ResetProps {
  name: string
  window: UsageWindow | null | undefined
  now: number
  align: string
}

function Reset({ name, window: w, now, align }: ResetProps) {
  return (
    <p className={align}>
      <span className='font-semibold text-stone-300'>{name}</span>
      <span className='block'>{w ? formatReset(w.resetsAt, now) : 'No data yet'}</span>
    </p>
  )
}

// The circles already show how much is used. This line says which circle is which and when each frees up;
// each half sits under its own circle.
export default function UsageDetails({ usage, error, now }: Props) {
  return (
    <div className='pt-1 text-[11px] leading-snug text-stone-400'>
      <div className='flex justify-between gap-3'>
        <Reset name='5-hour limit' window={usage?.session} now={now} align='text-left' />
        <Reset name='Weekly limit' window={usage?.weekly} now={now} align='text-right' />
      </div>
      {error && <p className='mt-2 text-center text-amber-400'>{error}</p>}
    </div>
  )
}
