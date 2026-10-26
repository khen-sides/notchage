import NotchView from '@/components/NotchView'

import type { NotchState } from '@/app/types'
import type { View } from '@/app/useNotch'

import { sampleState } from './mockNotch'

type Frame = 'main' | 'details' | 'settings' | 'done'

interface Props {
  frame: Frame
  now: number
}

const noop = () => {}

function stateFor(frame: Frame, now: number): NotchState {
  const base = sampleState(now)
  if (frame === 'main') {
    return {
      ...base,
      sessions: [
        { id: 'a', agent: 'claude', name: 'api-server-12', cwd: '', status: 'busy', entrypoint: 'cli', updatedAt: now },
        { id: 'b', agent: 'claude', name: 'docs-site-4', cwd: '', status: 'idle', entrypoint: 'cli', updatedAt: now - 12 * 60_000 },
        { id: 'c', agent: 'codex', name: 'billing-service', cwd: '', status: 'idle', entrypoint: 'cli', updatedAt: now - 3 * 60_000 },
      ],
    }
  }
  if (frame === 'done') {
    return { ...base, sessions: [{ id: 'a', agent: 'claude', name: 'api-server-12', cwd: '', status: 'idle', entrypoint: 'cli', updatedAt: now }] }
  }
  return base
}

const VIEWS: Record<Frame, View> = { main: 'main', details: 'details', settings: 'settings', done: 'main' }

// A still of the real notch UI. `inert` keeps it out of the tab order: the interactive one is in the hero.
export default function StaticNotch({ frame, now }: Props) {
  return (
    <div inert>
      <NotchView
        state={stateFor(frame, now)}
        now={now}
        open
        done={frame === 'done' ? ['api-server-12'] : null}
        view={VIEWS[frame]}
        setView={noop}
        toggleDetails={noop}
        onSettingsChange={noop}
      />
    </div>
  )
}
