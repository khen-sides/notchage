import PanelHeader from './PanelHeader'

import type { FocusAction } from '@/app/types'

// Same lengths electron/focus.js accepts.
const LENGTHS = [15, 25, 45, 60]

interface Props {
  onFocus: (action: FocusAction, minutes?: number) => void
  onBack: () => void
}

// No typed input: the notch window never takes keyboard focus, so a length is one click.
export default function FocusPanel({ onFocus, onBack }: Props) {
  return (
    <div className='pb-4 pt-2.5 text-[11.5px] leading-snug'>
      <PanelHeader title='Focus timer' onBack={onBack} />
      <p className='mt-1.5 text-pretty text-stone-400'>Pick how long to focus. The notch counts down and chimes when it is time for a 5 minute break.</p>
      <div role='group' aria-label='Focus length' className='mt-3 grid grid-cols-4 gap-1.5'>
        {LENGTHS.map((m) => (
          <button key={m} type='button' onClick={() => onFocus('start', m)} className='group rounded-2xl bg-[#1f1b19] py-3 hover:bg-stone-100 hover:text-black'>
            <span className='block text-[18px] font-semibold tabular-nums leading-none'>{m}</span>
            <span className='mt-1 block text-[11px] text-stone-400 group-hover:text-black/60'>min</span>
          </button>
        ))}
      </div>
    </div>
  )
}
