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
  status: 'busy' | 'idle'
  entrypoint: string
  updatedAt: number
}

export interface Settings {
  display: 'minimized' | 'always' | 'hover'
  position: 'left' | 'center' | 'right'
  followSessions: boolean
  sound: boolean
  ringAgent: 'claude' | 'codex'
  agents: Record<AgentId, boolean>
}

export type SettingsChange = Partial<Omit<Settings, 'agents'>> & { agents?: Partial<Settings['agents']> }

export interface NotchState {
  usage: UsageData | null
  plan: string | null
  error: string | null
  updatedAt: number | null
  sessions: Session[]
  agentUsage: Partial<Record<AgentId, AgentUsage>>
  settings: Settings
}

declare global {
  interface Window {
    notch: {
      getState: () => Promise<NotchState>
      onState: (cb: (state: NotchState) => void) => () => void
      onDone: (cb: (names: string[]) => void) => () => void
      onExpand: (cb: () => void) => () => void
      onCollapse: (cb: () => void) => () => void
      setSettings: (change: SettingsChange) => void
      reportHeight: (height: number) => void
    }
  }
}
