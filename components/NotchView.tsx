import type { RefObject } from 'react'

import Ring from '@/components/Ring'
import SessionList from '@/components/SessionList'
import SettingsPanel from '@/components/SettingsPanel'
import StatusIndicator from '@/components/StatusIndicator'
import UsageDetails from '@/components/UsageDetails'
import UsagePanel from '@/components/UsagePanel'

import type { NotchState, SettingsChange } from '@/app/types'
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
  toggleDetails: () => void
  onSettingsChange: (change: SettingsChange) => void
  note?: string | null
  onResume?: (id: string) => void
  onForget?: (id: string) => void
  notchRef?: RefObject<HTMLDivElement | null>
}

// Pure and prop-driven so the Electron window, the landing page demo and the static tour frames all render the same UI.
export default function NotchView({ state, now, open, done, away, view, setView, toggleDetails, onSettingsChange, note, onResume, onForget, notchRef }: NotchViewProps) {
  const { usage, error, sessions, closed, agentUsage, settings } = state
  const busy = sessions.filter((s) => s.status === 'busy').length
  const waiting = sessions.filter((s) => s.status === 'waiting').map((s) => s.name)
  const codexRings = settings.ringAgent === 'codex'
  const ringUsage = codexRings ? (agentUsage.codex ?? null) : usage
  const ringError = codexRings ? null : error

  return (
    <main className='flex justify-center'>
      <div ref={notchRef} className='notch w-[300px] bg-black px-5 pt-1.5 text-white' data-open={open} data-mode={settings.display} data-away={!!away}>
        <div className='relative flex h-[34px] items-center justify-between px-9'>
          <button type='button' onDoubleClick={toggleDetails} aria-label='Double-click for all usage details' className='ring-slot ring-slot-l rounded-full'>
            <Ring window={ringUsage?.session ?? null} stale={!!ringError} />
          </button>
          {away ? (
            <span className='status-slot absolute inset-x-0 flex items-center justify-center gap-1.5 whitespace-nowrap text-[11px] font-semibold text-sky-300'>
              <span className='dot-busy size-2 shrink-0 rounded-full bg-current' />
              Come back to your laptop
            </span>
          ) : (
            <StatusIndicator agent={settings.ringAgent} done={done} waiting={waiting} busy={busy} error={!!error} />
          )}
          <button type='button' onDoubleClick={toggleDetails} aria-label='Double-click for all usage details' className='ring-slot ring-slot-r rounded-full'>
            <Ring window={ringUsage?.weekly ?? null} stale={!!ringError} />
          </button>
        </div>
        {view === 'details' && <UsagePanel state={state} now={now} />}
        {view === 'settings' && <SettingsPanel settings={settings} onChange={onSettingsChange} onBack={() => setView('main')} />}
        {view === 'main' && (
          <>
            <UsageDetails usage={ringUsage} error={ringError} now={now} />
            <SessionList sessions={sessions} closed={closed ?? []} now={now} onResume={onResume} onForget={onForget} />
            {note && <p className='pb-1 text-[11px] text-white/70'>{note}</p>}
            <div className='flex justify-end pb-2'>
              <button type='button' onClick={() => setView('settings')} className='text-[11px] text-white/50 hover:text-white'>
                ⚙ Settings
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
