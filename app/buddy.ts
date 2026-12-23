import type { FocusTimer, Session } from './types'

export type Pose = 'idle' | 'working' | 'waving' | 'cheer' | 'focus' | 'sleep'
export type Tone = 'amber' | 'green' | 'sky' | null

export interface BuddyLine {
  pose: Pose
  bubble: string
  text: string
  sub: string
  tone: Tone
}

interface Input {
  sessions: Session[]
  done: string[] | null
  away?: boolean
  focus?: FocusTimer | null
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many)
const stillWorking = (busy: number) => (busy ? `${busy} ${plural(busy, 'other is', 'others are')} still working.` : '')

// What the buddy says, most urgent first: the user away, a session waiting on them, one just done, the focus timer, then quiet states.
export function buddyLine({ sessions, done, away, focus }: Input): BuddyLine {
  const waiting = sessions.filter((s) => s.status === 'waiting')
  const busy = sessions.filter((s) => s.status === 'busy')

  if (away) return { pose: 'waving', bubble: 'hey!', text: 'Come back to your laptop', sub: 'Your AI might need you.', tone: 'sky' }
  if (waiting.length) {
    const text = waiting.length === 1 ? `${waiting[0].name} needs your OK` : `${waiting.length} sessions need your OK`
    return { pose: 'waving', bubble: 'psst!', text, sub: `Answer it in its terminal. ${stillWorking(busy.length)}`.trim(), tone: 'amber' }
  }
  if (done?.length) {
    const text = done.length === 1 ? `${done[0]} is done` : `${done.length} sessions are done`
    return { pose: 'cheer', bubble: 'done!', text, sub: stillWorking(busy.length) || 'Ready for your next message.', tone: 'green' }
  }
  if (focus?.phase === 'ended') {
    return focus.from === 'focus'
      ? { pose: 'cheer', bubble: 'nice!', text: 'Focus done. Break time?', sub: 'Stretch, drink some water, look away from the screen.', tone: 'green' }
      : { pose: 'waving', bubble: 'back?', text: 'Break is over', sub: 'Ready to focus again?', tone: 'sky' }
  }
  if (focus) {
    const onBreak = focus.phase === 'break'
    return { pose: onBreak ? 'idle' : 'focus', bubble: onBreak ? 'ahh' : 'shh', text: onBreak ? 'Enjoy your break' : "You're in focus time", sub: "I'll still tell you if something needs you.", tone: null }
  }
  if (busy.length) {
    const text = busy.length === 1 ? `${busy[0].name} is on it` : `${busy.length} sessions on it`
    return { pose: 'working', bubble: 'on it', text, sub: "I'll tell you when it's done.", tone: null }
  }
  if (sessions.length) {
    return { pose: 'idle', bubble: 'hi!', text: 'All done for now', sub: `${sessions.length} ${plural(sessions.length, 'session is', 'sessions are')} ready for your next message.`, tone: null }
  }
  return { pose: 'sleep', bubble: 'zzz', text: 'Nothing running yet', sub: "Open Claude Code, Codex or OpenCode and I'll keep an eye on it.", tone: null }
}
