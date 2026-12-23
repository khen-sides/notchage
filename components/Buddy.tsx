import ClaudeLogo from './ClaudeLogo'
import CodexLogo from './CodexLogo'

import type { BuddyLine } from '@/app/buddy'

const TILE: Record<string, string> = {
  amber: 'bg-[#3a2814]',
  green: 'bg-[#1d2a1c]',
  sky: 'bg-[#1c2830]',
}

interface Props {
  agent: 'claude' | 'codex'
  line: BuddyLine
}

// The buddy stage: the mascot, posed for the state, says it in one plain sentence. The pose is drawn in notch-ui.css.
export default function Buddy({ agent, line }: Props) {
  return (
    <div className='buddy flex items-center gap-3.5 pt-3' data-pose={line.pose} role='status'>
      <div className={`relative grid size-20 shrink-0 place-items-center rounded-[22px] ${line.tone ? TILE[line.tone] : 'bg-[#2b1d17]'}`}>
        {agent === 'codex' ? <CodexLogo size={54} busy={line.pose === 'working'} /> : <ClaudeLogo size={54} busy={line.pose === 'working'} />}
        <span key={line.bubble} className='buddy-bubble absolute -right-2.5 -top-2 rounded-[9px] rounded-bl-[3px] bg-stone-100 px-1.5 py-0.5 text-[10px] font-bold leading-tight text-black' aria-hidden='true'>
          {line.bubble}
        </span>
      </div>
      <div className='min-w-0'>
        <p className='buddy-text text-[19px] font-semibold leading-[1.15] tracking-[-0.01em] text-pretty'>{line.text}</p>
        {line.sub && <p className='mt-1 text-[11.5px] leading-snug text-stone-400 text-pretty'>{line.sub}</p>}
      </div>
    </div>
  )
}
