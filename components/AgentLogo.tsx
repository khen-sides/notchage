import ClaudeLogo from './ClaudeLogo'
import CodexLogo from './CodexLogo'

interface Props {
  agent: 'claude' | 'codex'
  busy: boolean
}

// The logo follows the agent the rings are showing, so it is clear whose numbers they are.
export default function AgentLogo({ agent, busy }: Props) {
  return agent === 'codex' ? <CodexLogo busy={busy} /> : <ClaudeLogo busy={busy} />
}
