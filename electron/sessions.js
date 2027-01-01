const fs = require('fs')
const os = require('os')
const path = require('path')
const { transcriptPath } = require('./closed')

const SESSIONS_DIR = path.join(os.homedir(), '.claude', 'sessions')
// shortcut: a subagent silent for this long counts as dead, raise it if one command inside a subagent can run longer.
const SUBAGENT_QUIET_MS = 15 * 60 * 1000

function pidAlive(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch (err) {
    return err.code === 'EPERM'
  }
}

// A session's own status goes idle while its background subagents still work. Claude Code keeps a small
// agent-<id>.meta.json per subagent and adds `finished` to it at the end. Versions that never write `finished` do not
// write `requestShape` either, so their subagents are skipped instead of looking busy after they end.
function hasRunningSubagent(s, home, now = Date.now()) {
  try {
    const dir = path.join(transcriptPath(s.sessionId, s.cwd, home).slice(0, -'.jsonl'.length), 'subagents')
    return fs.readdirSync(dir).some((n) => {
      if (!n.endsWith('.meta.json')) return false
      try {
        // Only the transcript's time is read. One from before this process started was cut off with the old process.
        const activeAt = fs.statSync(path.join(dir, n.replace('.meta.json', '.jsonl'))).mtimeMs
        if (activeAt < (s.startedAt || 0) || now - activeAt > SUBAGENT_QUIET_MS) return false
        const meta = JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8'))
        return 'requestShape' in meta && !meta.finished
      } catch {
        return false
      }
    })
  } catch {
    // no subagents folder: the session never started one
    return false
  }
}

// Claude Code writes one <pid>.json per running session; `.key` files beside them are secrets and are never opened.
// shortcut: a recycled PID can show a dead session as alive, compare procStart if that ever happens.
function readSessions(dir = SESSIONS_DIR, isAlive = pidAlive, home = os.homedir()) {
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
        // 'waiting' is a turn paused on the user (a permission prompt, a question); waitingFor says what for, e.g. "approve Bash"
        status: s.status === 'busy' || s.status === 'waiting' ? s.status : hasRunningSubagent(s, home) ? 'busy' : 'idle',
        waitingFor: typeof s.waitingFor === 'string' ? s.waitingFor : '',
        entrypoint: s.entrypoint || '',
        updatedAt: s.updatedAt || 0,
      })
    } catch {
      // half-written file; the next poll reads it
    }
  }
  const rank = (s) => ['waiting', 'busy', 'idle'].indexOf(s.status)
  return sessions.sort((a, b) => rank(a) - rank(b) || b.updatedAt - a.updatedAt)
}

module.exports = { readSessions }
