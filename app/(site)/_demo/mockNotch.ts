import { AGENT_LABELS } from '@/app/types'
import type { AgentId, NotchState, Session, Settings, SettingsChange, UsageData } from '@/app/types'

const HOUR = 3_600_000
const iso = (ms: number) => new Date(ms).toISOString()

// Sound is off by default here: a visitor should not get speech out of their speakers unprompted.
export const DEMO_SETTINGS: Settings = {
  display: 'minimized',
  position: 'center',
  followSessions: true,
  alert: 'off',
  rememberClosed: true,
  awayReminder: true,
  ringAgent: 'claude',
  agents: { claude: true, codex: true, opencode: true },
}

function usageData(session: number, weekly: number, now: number): UsageData {
  const s = { percent: session, resetsAt: iso(now + 1.7 * HOUR) }
  const w = { percent: weekly, resetsAt: iso(now + 2.4 * 24 * HOUR) }
  return {
    session: s,
    weekly: w,
    limits: [
      { kind: 'session', ...s, severity: 'normal', scope: null },
      { kind: 'weekly_all', ...w, severity: 'normal', scope: null },
    ],
    credits: null,
  }
}

// Sample numbers only. Nothing on the landing page is read from a real account.
export function sampleState(now = Date.now()): NotchState {
  return {
    usage: usageData(26, 59, now),
    plan: 'team',
    error: null,
    updatedAt: now,
    sessions: [{ id: 'claude:docs-site-4', agent: 'claude', name: 'docs-site-4', cwd: '', status: 'idle', entrypoint: 'cli', updatedAt: now - 12 * 60_000 }],
    closed: [],
    agentUsage: { codex: { ...usageData(38, 12, now), plan: 'plus', updatedAt: now } },
    settings: DEMO_SETTINGS,
  }
}

const NAMES: Record<AgentId, string[]> = {
  claude: ['api-server-12', 'checkout-flow-7', 'mobile-app-3'],
  codex: ['billing-service', 'web-client'],
  opencode: ['Fix login redirect'],
}

const displayName = (s: Session) => (s.agent === 'claude' ? s.name : `${AGENT_LABELS[s.agent]} ${s.name}`)
const bump = (u: UsageData, session: number, weekly: number): UsageData => usageData(Math.min(100, (u.session?.percent ?? 0) + session), Math.min(100, (u.weekly?.percent ?? 0) + weekly), Date.now())

export interface DemoControls {
  startSession: (agent: AgentId) => void
  finishSession: () => void
  expand: () => void
  collapse: () => void
  reset: () => void
  // Ends the first Claude session for good, as closing its terminal and then its process would: the notch remembers it as closed.
  endSession: () => void
}

export interface MockNotch {
  bridge: Window['notch']
  controls: DemoControls
}

// Stands in for Electron's main process: it owns the state, applies settings, and fires the same events
// (state, done, expand, collapse) that the real window.notch bridge does, so the real notch UI runs unchanged in a browser.
export function createMockNotch(): MockNotch {
  let state = sampleState()
  let counter = 0
  const started: Record<AgentId, number> = { claude: 0, codex: 0, opencode: 0 }
  const stateListeners = new Set<(s: NotchState) => void>()
  const doneListeners = new Set<(names: string[]) => void>()
  const expandListeners = new Set<() => void>()
  const collapseListeners = new Set<() => void>()
  let focusTimer: ReturnType<typeof setTimeout> | undefined

  // A disabled agent's sessions are hidden, as in the real app.
  const view = (): NotchState => ({ ...state, sessions: state.sessions.filter((s) => state.settings.agents[s.agent]) })
  const publish = () => stateListeners.forEach((cb) => cb(view()))
  const subscribe = <T,>(set: Set<T>, cb: T) => {
    set.add(cb)
    return () => {
      set.delete(cb)
    }
  }

  const expand = () => expandListeners.forEach((cb) => cb())
  const collapse = () => collapseListeners.forEach((cb) => cb())

  const bridge: Window['notch'] = {
    getState: () => Promise.resolve(view()),
    onState: (cb) => subscribe(stateListeners, cb),
    onDone: (cb) => subscribe(doneListeners, cb),
    onWaiting: () => () => {},
    onAway: () => () => {},
    onBack: () => () => {},
    onExpand: (cb) => subscribe(expandListeners, cb),
    onCollapse: (cb) => subscribe(collapseListeners, cb),
    onFocusEnd: () => () => {},
    // Same rules as electron/focus.js, without the end alert: a visitor's timer just runs out quietly.
    focus: (action, minutes) => {
      clearTimeout(focusTimer)
      const now = Date.now()
      const chosen = minutes ?? state.focus?.minutes ?? 25
      const next =
        action === 'start' ? { phase: 'focus' as const, minutes: chosen, endsAt: now + chosen * 60_000 } : action === 'break' ? { phase: 'break' as const, minutes: chosen, endsAt: now + 5 * 60_000 } : null
      state = { ...state, focus: next }
      publish()
      if (next) {
        focusTimer = setTimeout(() => {
          state = { ...state, focus: { phase: 'ended', from: next.phase === 'focus' ? 'focus' : 'break', minutes: next.minutes, endsAt: next.endsAt } }
          publish()
        }, next.endsAt - now)
      }
    },
    setSettings: (change: SettingsChange) => {
      const prev = state.settings
      state = { ...state, settings: { ...prev, ...change, agents: { ...prev.agents, ...change.agents } } }
      publish()
      if (state.settings.display === 'always') expand()
      else if (prev.display === 'always') collapse()
    },
    // The demo opens no terminal; a resumed entry just leaves the list so the click visibly does something.
    resumeSession: (id) => {
      state = { ...state, closed: state.closed.filter((c) => c.id !== id), sessions: state.sessions.filter((s) => s.id !== id) }
      publish()
      return Promise.resolve({ ok: true })
    },
    forgetSession: (id) => {
      state = { ...state, closed: state.closed.filter((c) => c.id !== id) }
      publish()
      return Promise.resolve({ ok: true })
    },
    reportHeight: () => {},
  }

  const controls: DemoControls = {
    startSession: (agent) => {
      const names = NAMES[agent]
      const name = names[started[agent] % names.length]
      started[agent] += 1
      counter += 1
      const session: Session = { id: `${agent}:${name}-${counter}`, agent, name, cwd: '', status: 'busy', entrypoint: 'cli', updatedAt: Date.now() }
      state = { ...state, sessions: [session, ...state.sessions] }
      publish()
    },
    finishSession: () => {
      const running = state.sessions.find((s) => s.status === 'busy')
      if (!running) return
      const finished: Session = { ...running, status: 'idle', updatedAt: Date.now() }
      // Working costs usage: the numbers move a little each time a session finishes.
      const usage = running.agent === 'claude' && state.usage ? bump(state.usage, 2, 1) : state.usage
      const codex = running.agent === 'codex' && state.agentUsage.codex ? { ...state.agentUsage.codex, ...bump(state.agentUsage.codex, 3, 1) } : state.agentUsage.codex
      state = { ...state, usage, agentUsage: { ...state.agentUsage, codex }, sessions: state.sessions.map((s) => (s.id === running.id ? finished : s)) }
      publish()
      doneListeners.forEach((cb) => cb([displayName(finished)]))
    },
    endSession: () => {
      const target = state.sessions.find((s) => s.agent === 'claude')
      if (!target) return
      const entry = { id: target.id, name: target.name, title: '', cwd: target.cwd, closedAt: Date.now() }
      state = { ...state, sessions: state.sessions.filter((s) => s.id !== target.id), closed: [entry, ...state.closed] }
      publish()
    },
    expand,
    collapse,
    reset: () => {
      state = sampleState()
      counter = 0
      started.claude = 0
      started.codex = 0
      started.opencode = 0
      publish()
      collapse()
    },
  }

  return { bridge, controls }
}
