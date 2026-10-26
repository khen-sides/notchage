const fs = require('fs')
const os = require('os')
const path = require('path')

const SESSIONS_DIR = path.join(os.homedir(), '.claude', 'sessions')

function pidAlive(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch (err) {
    return err.code === 'EPERM'
  }
}

// Claude Code writes one <pid>.json per running session; `.key` files beside them are secrets and are never opened.
// shortcut: a recycled PID can show a dead session as alive, compare procStart if that ever happens.
function readSessions(dir = SESSIONS_DIR, isAlive = pidAlive) {
  let names
  try {
    names = fs.readdirSync(dir).filter((n) => n.endsWith('.json'))
  } catch {
    return []
  }
  const sessions = []
  for (const n of names) {
    try {
      const s = JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8'))
      if (!Number.isInteger(s.pid) || !isAlive(s.pid)) continue
      sessions.push({
        id: s.sessionId,
        agent: 'claude',
        // the process id of claude.exe: it is how the app tells whether the session still has its terminal
        pid: s.pid,
        // when that process started, which proves a process id still belongs to this session before anything is ended
        procStart: s.procStart,
        name: s.name || path.basename(s.cwd || '') || String(s.pid),
        cwd: s.cwd || '',
        status: s.status === 'busy' ? 'busy' : 'idle',
        entrypoint: s.entrypoint || '',
        updatedAt: s.updatedAt || 0,
      })
    } catch {
      // half-written file; the next poll reads it
    }
  }
  return sessions.sort((a, b) => (a.status === b.status ? b.updatedAt - a.updatedAt : a.status === 'busy' ? -1 : 1))
}

module.exports = { readSessions }
