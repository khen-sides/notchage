const fs = require('fs')
const os = require('os')
const path = require('path')
const { DatabaseSync } = require('node:sqlite')

// OpenCode keeps its data in the XDG data dir, which on Windows is still ~/.local/share/opencode.
const DB = path.join(os.homedir(), '.local', 'share', 'opencode', 'opencode.db')
const ACTIVE_MS = 30 * 60 * 1000
const BUSY_MS = 2 * 60 * 1000

const mtime = (file) => {
  try {
    return fs.statSync(file).mtimeMs
  } catch {
    return 0
  }
}

let cache = { sig: '', rows: [] }

// Read-only, and only re-queried when the database or its WAL changed. No credentials are read.
// shortcut: OpenCode records no process or busy flag, so a session counts as running if updated in the last 30 min
// and as working if updated in the last 2 min.
function readOpenCodeSessions(db = DB, now = Date.now()) {
  const sig = `${mtime(db)}:${mtime(`${db}-wal`)}`
  if (sig !== cache.sig) {
    let rows = []
    let conn
    try {
      conn = new DatabaseSync(db, { readOnly: true })
      rows = conn.prepare('select id, title, directory, time_updated from session where time_archived is null order by time_updated desc limit 10').all()
    } catch {
      rows = []
    } finally {
      conn?.close()
    }
    cache = { sig, rows }
  }
  return cache.rows
    .filter((r) => now - r.time_updated <= ACTIVE_MS)
    .map((r) => ({
      id: `opencode:${r.id}`,
      agent: 'opencode',
      name: r.title || path.basename(r.directory || '') || r.id,
      cwd: r.directory || '',
      status: now - r.time_updated < BUSY_MS ? 'busy' : 'idle',
      entrypoint: 'cli',
      updatedAt: r.time_updated,
    }))
}

module.exports = { readOpenCodeSessions }
