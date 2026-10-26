import { formatReset } from '@/app/format'
import type { NotchState } from '@/app/types'

interface Props {
  usage: NotchState['usage']
  error: string | null
  now: number
}

export default function UsageDetails({ usage, error, now }: Props) {
  return (
    <div className='grid grid-cols-2 gap-3 pb-3 pt-2 text-[11px] leading-tight'>
      <div>
        <p className='font-semibold'>5-hour</p>
        <p className='text-white/60'>{usage?.session ? formatReset(usage.session.resetsAt, now) : 'no data'}</p>
      </div>
      <div className='text-right'>
        <p className='font-semibold'>Weekly</p>
        <p className='text-white/60'>{usage?.weekly ? formatReset(usage.weekly.resetsAt, now) : 'no data'}</p>
      </div>
      {error && <p className='col-span-2 text-center text-amber-400'>{error}</p>}
    </div>
  )
}
