import { useLayoutEffect, useRef } from 'react'

import AgentLogo from './AgentLogo'

import type { PillLabel } from '@/app/pill'

interface Props {
  agent: 'claude' | 'codex'
  // A done, needs-you or notice label; it widens the minimized pill so it can be read without opening the notch.
  label: PillLabel | null
  // The label just cleared: the mascot is swallowing it before the pill shrinks back.
  leaving: boolean
  busy: number
  error: boolean
  // Time left on a running focus timer or break ("24:13"); shown in place of the busy count.
  focusLeft?: string | null
  onBreak?: boolean
}

// One mascot that never remounts: a label unrolls out of it as the pill grows, and is swallowed by it as the pill
// shrinks. When the label comes or goes the mascot's place in the row changes; it glides there (FLIP) instead of jumping.
export default function StatusIndicator({ agent, label, leaving, busy, error, focusLeft, onBreak }: Props) {
  const mascot = useRef<HTMLSpanElement>(null)
  const lastLeft = useRef<number | null>(null)

  useLayoutEffect(() => {
    const el = mascot.current
    if (!el) return
    const left = el.offsetLeft
    const from = lastLeft.current
    lastLeft.current = left
    if (from === null || from === left || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // The same spring as the pill's edge (notch-ui.css), so the mascot keeps its distance from it the whole way.
    const [spring, duration] = label ? ['--spring-bouncy', 784] : ['--spring-close', 422]
    const easing = getComputedStyle(el).getPropertyValue(spring).trim() || 'ease-out'
    el.animate({ transform: [`translateX(${from - left}px)`, 'none'] }, { duration, easing })
  })

  const pose = label ? label.pose : focusLeft && !onBreak ? 'focus' : undefined
  return (
    <span className={`status-slot absolute inset-x-[34px] flex items-center justify-center text-[11px] font-semibold ${label ? label.tone : ''}`}>
      <span ref={mascot} className='pill-mascot relative z-10 flex shrink-0'>
        <span key={leaving ? 'gulp' : 'still'} className={`flex ${leaving ? 'pill-gulp' : ''}`} data-pose={pose}>
          <AgentLogo agent={agent} busy={!label && busy > 0} />
        </span>
      </span>
      {label ? (
        // Keyed by the label, so each new notification unrolls again.
        <span key={label.id} className='pill-label flex min-w-0 pl-1.5' data-leaving={leaving}>
          {/* Only the name is cut short: "needs you" and "done" are the part that matters. */}
          <span className='done-label flex min-w-0 whitespace-nowrap'>
            <span className='truncate'>{label.name}</span>
            {label.verb && <span className='shrink-0 whitespace-pre'> {label.verb}</span>}
          </span>
        </span>
      ) : (
        <>
          {focusLeft ? (
            <span className={`pl-1.5 tabular-nums ${onBreak ? 'text-sky-300' : ''}`}>{focusLeft}</span>
          ) : (
            busy > 0 && (
              <span key={busy} className='count-pop pl-1.5 tabular-nums'>
                {busy}
              </span>
            )
          )}
          {error && (
            <span className='pl-1 text-amber-400' title='Usage could not be checked. Open the notch to see why.'>
              !
            </span>
          )}
        </>
      )}
    </span>
  )
}
