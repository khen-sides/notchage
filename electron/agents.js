const { readSessions: readClaudeSessions } = require('./sessions')
const { readCodexSessions } = require('./providers/codex')
const { readOpenCodeSessions } = require('./providers/opencode')

const LABELS = { claude: 'Claude', codex: 'Codex', opencode: 'OpenCode' }

const READERS = {
  claude: readClaudeSessions,
  codex: readCodexSessions,
  opencode: readOpenCodeSessions,
}

// Working sessions first, then the most recently active. A reader that throws only loses its own agent.
function readAllSessions(enabled) {
  const sessions = []
  for (const [id, read] of Object.entries(READERS)) {
    if (!enabled[id]) continue
    try {
      sessions.push(...read())
    } catch {
      // one broken agent must not hide the others
    }
  }
  return sessions.sort((a, b) => (a.status === b.status ? b.updatedAt - a.updatedAt : a.status === 'busy' ? -1 : 1))
}

// Spoken and shown name: Claude sessions keep their own name, others are prefixed with the agent.
function displayName(session) {
  return session.agent === 'claude' ? session.name : `${LABELS[session.agent]} ${session.name}`
}

module.exports = { LABELS, readAllSessions, displayName }
