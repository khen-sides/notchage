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

export default function SessionList({ sessions, closed, now, onResume, onForget }: Props) {
  // Tag each row with its agent only when more than one agent is running, otherwise it is just noise.
  const mixed = new Set(sessions.map((s) => s.agent)).size > 1
  const empty = sessions.length === 0 && closed.length === 0

  return (
    <ul className='border-t border-white/10 pb-2 pt-2 text-[11px]'>
      {empty && <li className='text-white/60'>No agent sessions running. Start Claude Code, Codex or OpenCode and it shows up here.</li>}
      {sessions.slice(0, MAX_SESSIONS).map((s) => (
        <li key={s.id} className='flex items-center gap-2 py-0.5' title={s.cwd}>
          <span className={`size-2 shrink-0 rounded-full ${s.status === 'waiting' ? 'dot-busy bg-amber-400' : s.status === 'busy' ? 'dot-busy bg-white' : 'bg-white/30'}`} />
          <span className={`truncate ${s.status === 'idle' ? 'text-white/60' : ''}`}>{s.name}</span>
          {mixed && <span className='shrink-0 rounded bg-white/10 px-1 text-[9px] text-white/60'>{AGENT_LABELS[s.agent]}</span>}
          {s.status === 'waiting' ? (
            <span className='ml-auto max-w-[130px] shrink-0 truncate text-amber-400'>{s.waitingFor || 'needs you'}</span>
          ) : (
            <span className='ml-auto shrink-0 text-white/60'>{s.status === 'busy' ? 'working' : formatAgo(s.updatedAt, now)}</span>
          )}
        </li>
      ))}
      {sessions.length > MAX_SESSIONS && <li className='pt-0.5 text-white/60'>+{sessions.length - MAX_SESSIONS} more</li>}
      {closed.map((c) => (
        <li key={c.id} className='flex items-center gap-2 py-0.5' title={`${c.cwd}\nClick to reopen in a new terminal.`}>
          <button type='button' onClick={() => onResume?.(c.id)} className='flex min-w-0 flex-1 items-center gap-2 text-left hover:bg-white/5'>
            <span className='size-2 shrink-0 rounded-full border border-white/30' />
            <span className='truncate text-white/60'>{c.title || c.name}</span>
            <span className='shrink-0 rounded bg-white/10 px-1 text-[9px] text-white/60'>closed</span>
            <span className='ml-auto shrink-0 text-white/60'>{formatAgo(c.closedAt, now)}</span>
          </button>
          <button type='button' onClick={() => onForget?.(c.id)} aria-label={`Forget ${c.title || c.name}`} className='shrink-0 text-white/40 hover:text-white'>
            ×
          </button>
        </li>
      ))}
    </ul>
  )
}
