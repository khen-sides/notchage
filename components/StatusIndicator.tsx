import AgentLogo from './AgentLogo'

interface Props {
  agent: 'claude' | 'codex'
  done: string[] | null
  // Names of sessions paused on a permission prompt or a question.
  waiting: string[]
  busy: number
  error: boolean
}

// In the minimized pill only the dot (green done, amber waiting) or logo (otherwise) shows; the label appears once expanded.
export default function StatusIndicator({ agent, done, waiting, busy, error }: Props) {
  // Done lasts a few seconds, so it goes first; a waiting label is still there after it.
  const names = done ?? waiting
  if (names.length) {
    const verb = done ? 'done' : names.length > 1 ? 'need you' : 'needs you'
    return (
      <span className={`status-slot flex max-w-[110px] items-center gap-1.5 text-[11px] font-semibold ${done ? 'text-green-400' : 'text-amber-400'}`}>
        <span className='size-2 shrink-0 rounded-full bg-current' />
        <span className='done-label truncate'>{names.length > 1 ? `${names.length} sessions ${verb}` : `${names[0]} ${verb}`}</span>
      </span>
    )
  }
  return (
    <span className='status-slot flex items-center gap-1.5 text-[11px] font-semibold'>
      <AgentLogo agent={agent} busy={busy > 0} />
      {busy > 0 && busy}
      {error && <span className='text-amber-400'>!</span>}
    </span>
  )
}
