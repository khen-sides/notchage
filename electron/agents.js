const { readSessions: readClaudeSessions } = require('./sessions')
const { readCodexSessions } = require('./providers/codex')
const { readOpenCodeSessions } = require('./providers/opencode')

const LABELS = { claude: 'Claude', codex: 'Codex', opencode: 'OpenCode' }

const READERS = {
  claude: readClaudeSessions,
  codex: readCodexSessions,
  opencode: readOpenCodeSessions,
}

// Sessions waiting on the user come first, then working ones, then the most recently active.
function sortSessions(sessions) {
  const rank = (s) => ['waiting', 'busy', 'idle'].indexOf(s.status)
  return sessions.sort((a, b) => rank(a) - rank(b) || b.updatedAt - a.updatedAt)
}

// A reader that throws only loses its own agent.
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
  return sortSessions(sessions)
}

// Spoken and shown name: Claude sessions keep their own name, others are prefixed with the agent.
function displayName(session) {
  return session.agent === 'claude' ? session.name : `${LABELS[session.agent]} ${session.name}`
}

module.exports = { LABELS, readAllSessions, sortSessions, displayName }
