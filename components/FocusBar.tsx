import { TimerIcon } from './Icons'

import type { FocusAction, FocusTimer } from '@/app/types'

// "24:13", or "1:00:00" past an hour. Never negative: the main process ends the timer, this only draws it.
export function formatLeft(endsAt: number, now: number): string {
  const s = Math.max(0, Math.ceil((endsAt - now) / 1000))
  const mm = String(Math.floor(s / 60) % 60).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return s >= 3600 ? `${Math.floor(s / 3600)}:${mm}:${ss}` : `${Math.floor(s / 60)}:${ss}`
}

const chip = 'rounded-full px-3 py-1.5 font-semibold'

interface Props {
  focus: FocusTimer
  now: number
  onFocus: (action: FocusAction, minutes?: number) => void
}

// The running timer, or what to do once it ends, sitting above the session list.
export default function FocusBar({ focus, now, onFocus }: Props) {
  if (focus.phase === 'ended') {
    const afterFocus = focus.from === 'focus'
    return (
      <div className={`mt-2 rounded-2xl p-2 text-[11.5px] ${afterFocus ? 'bg-green-400/10' : 'bg-sky-300/10'}`}>
        {/* The buddy above already says the timer ended; this tile only offers what to do next. */}
        <div className='flex gap-1.5'>
          {afterFocus ? (
            <button type='button' onClick={() => onFocus('break')} className={`${chip} bg-green-400 text-black hover:bg-green-300`}>
              Take a 5 min break
            </button>
          ) : (
            <button type='button' onClick={() => onFocus('start', focus.minutes)} className={`${chip} bg-sky-300 text-black hover:bg-sky-200`}>
              Focus again, {focus.minutes} min
            </button>
          )}
          <button type='button' onClick={() => onFocus('stop')} className={`${chip} bg-white/[0.08] text-stone-100 hover:bg-white/15`}>
            I&apos;m done
          </button>
        </div>
      </div>
    )
  }

  const onBreak = focus.phase === 'break'
  const total = (onBreak ? 5 : focus.minutes) * 60_000
  const done = Math.min(1, Math.max(0, 1 - (focus.endsAt - now) / total))
  return (
    <div className='mt-2 rounded-2xl bg-[#1f1b19] px-3 py-2.5 text-[11.5px]'>
      <div className='flex items-center gap-1.5'>
        <span className={onBreak ? 'text-sky-300' : ''}>
          <TimerIcon />
        </span>
        <span className='font-semibold'>{onBreak ? 'On a break' : 'Focusing'}</span>
        <span className='ml-auto font-semibold tabular-nums'>{formatLeft(focus.endsAt, now)} left</span>
        <button type='button' onClick={() => onFocus('stop')} className='-my-1 -mr-1.5 rounded-full border border-white/15 px-2.5 py-1 text-stone-400 hover:border-transparent hover:bg-white/10 hover:text-stone-100'>
          {onBreak ? 'End break' : 'Stop'}
        </button>
      </div>
      <div className='mt-2 h-1 rounded-full bg-white/10'>
        <div className={`h-1 rounded-full ${onBreak ? 'bg-sky-300' : 'bg-[#d97757]'}`} style={{ width: `${done * 100}%` }} />
      </div>
    </div>
  )
}
