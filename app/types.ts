export const AGENT_IDS = ['claude', 'codex', 'opencode'] as const
export type AgentId = (typeof AGENT_IDS)[number]

export const AGENT_LABELS: Record<AgentId, string> = {
  claude: 'Claude',
  codex: 'Codex',
  opencode: 'OpenCode',
}

export interface UsageWindow {
  percent: number
  resetsAt: string | null
}

export interface UsageLimit extends UsageWindow {
  kind: string
  severity: string
  scope: string | null
}

export interface Credits {
  enabled: boolean
  reason: string | null
  used: number | null
  limit: number | null
  currency: string
}

export interface UsageData {
  session: UsageWindow | null
  weekly: UsageWindow | null
  limits: UsageLimit[]
  credits: Credits | null
}

export interface AgentUsage extends UsageData {
  plan: string | null
  updatedAt: number
}

export interface Session {
  id: string
  agent: AgentId
  name: string
  cwd: string
  // 'waiting': the turn is paused on the user, usually a permission prompt. Claude only.
  status: 'busy' | 'waiting' | 'idle'
  // What it waits for, in Claude Code's own words ("approve Bash"). Empty unless waiting.
  waitingFor?: string
  entrypoint: string
  updatedAt: number
}

// A Claude session that disappeared (its terminal was closed) and can be resumed from its saved conversation.
export interface ClosedSession {
  id: string
  name: string
  // The conversation's title ("Building a Windows app"), easier to recognise than the generated name. May be empty.
  title: string
  cwd: string
  closedAt: number
}

// What the main process answers to "resume this closed session".
export interface ResumeResult {
  ok: boolean
  reason?: 'unsupported' | 'folder-missing' | 'failed' | null
}

export interface Settings {
  display: 'minimized' | 'always' | 'hover'
  position: 'left' | 'center' | 'right'
  followSessions: boolean
  // What plays when a session finishes: a spoken name in a female or male voice, just a chime, or nothing.
  alert: 'female' | 'male' | 'chime' | 'off'
  rememberClosed: boolean
  // Widen the notch with a come-back label after you step away from the computer.
  awayReminder: boolean
  ringAgent: 'claude' | 'codex'
  agents: Record<AgentId, boolean>
}

export type SettingsChange = Partial<Omit<Settings, 'agents'>> & { agents?: Partial<Settings['agents']> }

// The focus timer, owned by the main process. `minutes` is the chosen focus length; 'ended' waits for the user,
// and `from` says whether a focus or a break just ran out.
export interface FocusTimer {
  phase: 'focus' | 'break' | 'ended'
  minutes: number
  endsAt: number
  from?: 'focus' | 'break'
}

export type FocusAction = 'start' | 'break' | 'stop'

export interface NotchState {
  usage: UsageData | null
  plan: string | null
  error: string | null
  updatedAt: number | null
  sessions: Session[]
  closed: ClosedSession[]
  agentUsage: Partial<Record<AgentId, AgentUsage>>
  settings: Settings
  focus?: FocusTimer | null
}

declare global {
  interface Window {
    notch: {
      getState: () => Promise<NotchState>
      onState: (cb: (state: NotchState) => void) => () => void
      onDone: (cb: (names: string[]) => void) => () => void
      onWaiting: (cb: (names: string[]) => void) => () => void
      onAway: (cb: () => void) => () => void
      onBack: (cb: () => void) => () => void
      onExpand: (cb: () => void) => () => void
      onCollapse: (cb: () => void) => () => void
      onFocusEnd: (cb: (from: 'focus' | 'break') => void) => () => void
      resumeSession: (id: string) => Promise<ResumeResult>
      forgetSession: (id: string) => Promise<{ ok: boolean }>
      setSettings: (change: SettingsChange) => void
      focus: (action: FocusAction, minutes?: number) => void
      reportHeight: (height: number) => void
    }
  }
}
