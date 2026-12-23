import { CloseIcon } from './Icons'

import { formatAgo } from '@/app/format'
import { AGENT_LABELS } from '@/app/types'
import type { ClosedSession, Session } from '@/app/types'

const MAX_SESSIONS = 5

interface Props {
  sessions: Session[]
  closed: ClosedSession[]
  now: number
  onResume?: (id: string) => void
  onForget?: (id: string) => void
}

// An idle session has finished its turn and is ready for the next message.
function readyLabel(at: number, now: number) {
  const ago = formatAgo(at, now)
  return ago === 'just now' ? 'ready' : `ready · ${ago}`
}

export default function SessionList({ sessions, closed, now, onResume, onForget }: Props) {
  // Tag each row with its agent only when more than one agent is running, otherwise it is just noise.
  const mixed = new Set(sessions.map((s) => s.agent)).size > 1
  const empty = sessions.length === 0 && closed.length === 0

  return (
    <div className='flex min-h-0 flex-col pb-1 pt-3 text-[12px]'>
      {/* The empty case is said by the buddy above; the list just stays out of the way. */}
      <ul className='min-h-0 max-h-[220px] overflow-y-auto overflow-x-hidden'>
        {sessions.slice(0, MAX_SESSIONS).map((s) => (
          <li key={s.id} className='flex items-center gap-2.5 py-1' title={s.status === 'waiting' && s.waitingFor ? `${s.cwd}\nWaiting for: ${s.waitingFor}` : s.cwd}>
            <span className={`size-2 shrink-0 rounded-full ${s.status === 'waiting' ? 'dot-busy bg-amber-400' : s.status === 'busy' ? 'dot-busy bg-[#d97757]' : 'bg-stone-600'}`} />
            <span className={`truncate ${s.status === 'idle' ? 'text-stone-400' : ''}`}>{s.name}</span>
            {mixed && <span className='shrink-0 rounded-full bg-white/[0.07] px-1.5 text-[10px] text-stone-400'>{AGENT_LABELS[s.agent]}</span>}
            {s.status === 'waiting' ? (
              <span className='ml-auto shrink-0 text-[11px] font-semibold text-amber-400'>needs your OK</span>
            ) : (
              <span className='ml-auto shrink-0 text-[11px] text-stone-400'>{s.status === 'busy' ? 'working' : readyLabel(s.updatedAt, now)}</span>
            )}
          </li>
        ))}
        {sessions.length > MAX_SESSIONS && <li className='pt-0.5 text-[11px] text-stone-400'>and {sessions.length - MAX_SESSIONS} more</li>}
        {closed.length > 0 && <li className={`pb-0.5 text-[11px] text-stone-400 ${sessions.length ? 'mt-2' : ''}`}>Closed by accident? Click one to reopen it.</li>}
        {closed.map((c) => (
          <li key={c.id} className='flex items-center gap-1' title={c.cwd}>
            <button type='button' onClick={() => onResume?.(c.id)} className='-ml-1.5 flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1.5 py-1 text-left hover:bg-white/[0.07]'>
              <span className='size-2 shrink-0 rounded-full border border-stone-500' />
              <span className='truncate text-stone-400'>{c.title || c.name}</span>
              <span className='ml-auto shrink-0 text-[11px] text-stone-400'>closed {formatAgo(c.closedAt, now)}</span>
            </button>
            <button type='button' onClick={() => onForget?.(c.id)} aria-label={`Forget ${c.title || c.name}`} title='Remove from this list' className='ml-1 shrink-0 rounded-full p-1.5 text-stone-400 hover:bg-white/[0.07] hover:text-stone-100'>
              <CloseIcon />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
