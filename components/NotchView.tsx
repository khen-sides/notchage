import { useRef } from 'react'
import type { RefObject } from 'react'

import Buddy from '@/components/Buddy'
import FocusBar, { formatLeft } from '@/components/FocusBar'
import FocusPanel from '@/components/FocusPanel'
import { GearIcon, TimerIcon, UsageIcon } from '@/components/Icons'
import Ring from '@/components/Ring'
import SessionList from '@/components/SessionList'
import SettingsPanel from '@/components/SettingsPanel'
import StatusIndicator from '@/components/StatusIndicator'
import UsageDetails from '@/components/UsageDetails'
import UsagePanel from '@/components/UsagePanel'

import { buddyLine } from '@/app/buddy'
import { pillLabel, useLeaving } from '@/app/pill'
import { useHeightMorph } from '@/app/useHeightMorph'
import type { FocusAction, NotchState, SettingsChange } from '@/app/types'
import type { View } from '@/app/useNotch'

export interface NotchViewProps {
  state: NotchState
  now: number
  open: boolean
  done: string[] | null
  // No keyboard or mouse input for 2 minutes: the pill widens with a come-back label.
  away?: boolean
  view: View
  setView: (view: View) => void
  openDetails: () => void
  onSettingsChange: (change: SettingsChange) => void
  onFocus?: (action: FocusAction, minutes?: number) => void
  note?: string | null
  onResume?: (id: string) => void
  onForget?: (id: string) => void
  notchRef?: RefObject<HTMLDivElement | null>
}

const noop = () => {}
const SWALLOW_MS = 360
const footerButton = 'flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-stone-400 hover:bg-white/[0.07] hover:text-stone-100'

// Pure and prop-driven so the Electron window, the landing page demo and the static tour frames all render the same UI.
export default function NotchView({ state, now, open, done, away, view, setView, openDetails, onSettingsChange, onFocus = noop, note, onResume, onForget, notchRef }: NotchViewProps) {
  const localRef = useRef<HTMLDivElement>(null)
  const ref = notchRef ?? localRef
  useHeightMorph(ref, open, view)
  const { usage, error, sessions, closed, agentUsage, settings, focus } = state
  const busy = sessions.filter((s) => s.status === 'busy').length
  const waiting = sessions.filter((s) => s.status === 'waiting').map((s) => s.name)
  const codexRings = settings.ringAgent === 'codex'
  const ringUsage = codexRings ? (agentUsage.codex ?? null) : usage
  const ringError = codexRings ? null : error
  const ringAgent = codexRings ? 'Codex' : 'Claude'
  const counting = focus && focus.phase !== 'ended' ? formatLeft(focus.endsAt, now) : null
  // The mascot swallows a cleared label (SWALLOW_MS, see .pill-label in notch-ui.css) before the pill shrinks back.
  const { shown: label, leaving } = useLeaving(pillLabel({ away, focus, open, done, waiting }), SWALLOW_MS)
  const ringLabel = (name: string, pct: number | undefined) => `${ringAgent} ${name} limit: ${pct === undefined ? 'no data yet' : `${Math.round(pct)}% used`}. Click for details.`

  return (
    <main className='flex justify-center'>
      <div
        ref={ref}
        className='notch flex max-h-[520px] w-[340px] flex-col bg-[#13110f] px-5 pt-1.5 text-stone-100'
        data-open={open}
        data-mode={settings.display}
        data-view={view}
        data-wide={!!label}
      >
        <div className='relative flex h-[34px] items-center justify-between px-9'>
          <button
            type='button'
            onClick={openDetails}
            aria-label={ringLabel('5-hour', ringUsage?.session?.percent)}
            title={ringLabel('5-hour', ringUsage?.session?.percent)}
            className='ring-slot ring-slot-l rounded-full'
          >
            <Ring window={ringUsage?.session ?? null} stale={!!ringError} />
          </button>
          <StatusIndicator agent={settings.ringAgent} label={label} leaving={leaving} busy={busy} error={!!error} focusLeft={counting} onBreak={focus?.phase === 'break'} />
          <button
            type='button'
            onClick={openDetails}
            aria-label={ringLabel('weekly', ringUsage?.weekly?.percent)}
            title={ringLabel('weekly', ringUsage?.weekly?.percent)}
            className='ring-slot ring-slot-r rounded-full'
          >
            <Ring window={ringUsage?.weekly ?? null} stale={!!ringError} />
          </button>
        </div>
        {/* Keyed by view, so switching screens replays the entrance (see .view-in in notch-ui.css). */}
        <div key={view} className='view-in flex min-h-0 flex-col'>
          {view === 'details' && <UsagePanel state={state} now={now} onBack={() => setView('main')} />}
          {view === 'settings' && <SettingsPanel settings={settings} onChange={onSettingsChange} onBack={() => setView('main')} />}
          {view === 'focus' && <FocusPanel onFocus={onFocus} onBack={() => setView('main')} />}
          {view === 'main' && (
            <>
              <UsageDetails usage={ringUsage} error={ringError} now={now} />
              <Buddy agent={settings.ringAgent} line={buddyLine({ sessions, done, away, focus })} />
              {focus && <FocusBar focus={focus} now={now} onFocus={onFocus} />}
              <SessionList sessions={sessions} closed={closed ?? []} now={now} onResume={onResume} onForget={onForget} />
              {note && <p className='pb-1 text-[11px] text-stone-400'>{note}</p>}
              <div className='-mx-2.5 flex items-center justify-between pb-2 pt-0.5 text-[11.5px]'>
                {focus ? (
                  <span />
                ) : (
                  <button type='button' onClick={() => setView('focus')} className={footerButton}>
                    <TimerIcon />
                    Focus timer
                  </button>
                )}
                <div className='flex'>
                  <button type='button' onClick={openDetails} className={footerButton}>
                    <UsageIcon />
                    Usage
                  </button>
                  <button type='button' onClick={() => setView('settings')} className={footerButton}>
                    <GearIcon />
                    Settings
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  )
}
