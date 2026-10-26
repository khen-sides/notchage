import AgentLogo from './AgentLogo'

interface Props {
  agent: 'claude' | 'codex'
  done: string[] | null
  busy: number
  error: boolean
}

// In the minimized pill only the dot (done) or logo (otherwise) shows; the done label appears once expanded.
export default function StatusIndicator({ agent, done, busy, error }: Props) {
  if (done) {
    return (
      <span className='status-slot flex max-w-[110px] items-center gap-1.5 text-[11px] font-semibold text-green-400'>
        <span className='size-2 shrink-0 rounded-full bg-green-400' />
        <span className='done-label truncate'>{done.length > 1 ? `${done.length} sessions done` : `${done[0]} done`}</span>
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
