import { useEffect, useState } from 'react'

import type { FocusTimer } from './types'
import type { Pose } from './buddy'

export interface PillLabel {
  // Changes whenever the label means something new, so its entrance plays again.
  id: string
  // The part that may be cut short ("api-server-12"), and the part that never is ("done").
  name: string
  verb: string
  tone: string
  pose: Pose
}

interface Input {
  away?: boolean
  focus?: FocusTimer | null
  open: boolean
  done: string[] | null
  waiting: string[]
}

const many = (names: string[]) => (names.length > 1 ? `${names.length} sessions` : names[0])

// What the minimized pill says next to the mascot, most urgent first. Once open, a finished timer is explained by
// the focus bar instead, and a session that is done or needs you takes the pill first.
export function pillLabel({ away, focus, open, done, waiting }: Input): PillLabel | null {
  if (away) return { id: 'away', name: 'Come back to your laptop', verb: '', tone: 'text-sky-300', pose: 'waving' }
  if (done?.length) return { id: `done:${done.join()}`, name: many(done), verb: 'done', tone: 'text-green-400', pose: 'cheer' }
  if (waiting.length) return { id: `waiting:${waiting.join()}`, name: many(waiting), verb: waiting.length > 1 ? 'need you' : 'needs you', tone: 'text-amber-400', pose: 'waving' }
  if (focus?.phase === 'ended' && !open) {
    return focus.from === 'focus'
      ? { id: 'focus-done', name: 'Focus done. Take a break', verb: '', tone: 'text-green-400', pose: 'cheer' }
      : { id: 'break-over', name: 'Break is over', verb: '', tone: 'text-sky-300', pose: 'waving' }
  }
  return null
}

// Keeps a label on screen for `ms` after it clears, flagged as leaving, so the mascot can swallow it before the pill
// shrinks. A new label cancels the exit at once.
// Compared by id: the label object is rebuilt on every render.
export function useLeaving<T extends { id: string }>(value: T | null, ms: number): { shown: T | null; leaving: boolean } {
  const [last, setLast] = useState<T | null>(value)
  if (value && value.id !== last?.id) setLast(value)
  useEffect(() => {
    if (value || !last) return
    const t = setTimeout(() => setLast(null), ms)
    return () => clearTimeout(t)
  }, [value, last, ms])
  return { shown: value ?? last, leaving: !value && !!last }
}
