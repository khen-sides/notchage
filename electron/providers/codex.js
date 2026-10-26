const fs = require('fs')
const os = require('os')
const path = require('path')

const ROOT = path.join(os.homedir(), '.codex', 'sessions')
const ACTIVE_MS = 30 * 60 * 1000
const BUSY_MS = 20 * 1000
const TAIL_BYTES = 256 * 1024
const HEAD_BYTES = 16 * 1024

const pad = (n) => String(n).padStart(2, '0')

// Codex writes one rollout-*.jsonl per thread under YYYY/MM/DD. Only the last few days are scanned.
function recentRollouts(root, now) {
  const dirs = new Set()
  for (let back = 0; back < 3; back += 1) {
    const d = new Date(now - back * 86400000)
    dirs.add(path.join(root, String(d.getFullYear()), pad(d.getMonth() + 1), pad(d.getDate())))
    dirs.add(path.join(root, String(d.getUTCFullYear()), pad(d.getUTCMonth() + 1), pad(d.getUTCDate())))
  }
  const files = []
  for (const dir of dirs) {
    let names
    try {
      names = fs.readdirSync(dir)
    } catch {
      continue
    }
    for (const n of names) {
      if (!n.startsWith('rollout-') || !n.endsWith('.jsonl')) continue
      const file = path.join(dir, n)
      try {
        files.push({ file, mtime: fs.statSync(file).mtimeMs })
      } catch {
        // file vanished between readdir and stat
      }
    }
  }
  return files.sort((a, b) => b.mtime - a.mtime)
}

function readRange(file, start, length) {
  const fd = fs.openSync(file, 'r')
  try {
    const buf = Buffer.alloc(length)
    const n = fs.readSync(fd, buf, 0, length, start)
    return buf.toString('utf8', 0, n)
  } finally {
    fs.closeSync(fd)
  }
}

function firstLine(file) {
  const head = readRange(file, 0, HEAD_BYTES)
  return head.slice(0, head.indexOf('\n') === -1 ? head.length : head.indexOf('\n'))
}

// shortcut: "working" means the rollout file was written in the last 20 s, Codex has no explicit busy flag in these logs.
function readCodexSessions(root = ROOT, now = Date.now()) {
  const sessions = []
  for (const { file, mtime } of recentRollouts(root, now)) {
    if (now - mtime > ACTIVE_MS) continue
    let meta = {}
    try {
      meta = JSON.parse(firstLine(file)).payload || {}
    } catch {
      // unreadable first line: fall back to the file name
    }
    const cwd = meta.cwd || ''
    sessions.push({
      id: `codex:${meta.id || path.basename(file)}`,
      agent: 'codex',
      name: path.basename(cwd) || path.basename(file, '.jsonl'),
      cwd,
      status: now - mtime < BUSY_MS ? 'busy' : 'idle',
      entrypoint: 'cli',
      updatedAt: mtime,
    })
  }
  return sessions
}

function limitWindow(w, now) {
  if (!w || typeof w.used_percent !== 'number' || !w.resets_at || w.resets_at * 1000 <= now) return null
  return { percent: w.used_percent, resetsAt: new Date(w.resets_at * 1000).toISOString() }
}

let usageCache = { file: '', mtime: 0, result: null }

// Codex records the limits it saw on every turn in the rollout log, so this needs no network and no login.
// shortcut: primary is taken as the 5-hour window and secondary as the weekly one, as in Codex's own logs.
function readCodexUsage(root = ROOT, now = Date.now()) {
  const newest = recentRollouts(root, now)[0]
  if (!newest) return null
  if (usageCache.file === newest.file && usageCache.mtime === newest.mtime) return usageCache.result
  let result = null
  try {
    const size = fs.statSync(newest.file).size
    const tail = readRange(newest.file, Math.max(0, size - TAIL_BYTES), TAIL_BYTES)
    const lines = tail.split('\n').reverse()
    for (const line of lines) {
      if (!line.includes('"rate_limits"')) continue
      let parsed
      try {
        parsed = JSON.parse(line)
      } catch {
        continue
      }
      const limits = parsed.payload?.rate_limits || parsed.rate_limits
      if (!limits) continue
      const session = limitWindow(limits.primary, now)
      const weekly = limitWindow(limits.secondary, now)
      if (!session && !weekly) break
      result = {
        updatedAt: Date.parse(parsed.timestamp) || newest.mtime,
        plan: limits.plan_type || null,
        usage: {
          session,
          weekly,
          limits: [
            session && { kind: 'session', ...session, severity: 'normal', scope: null },
            weekly && { kind: 'weekly_all', ...weekly, severity: 'normal', scope: null },
          ].filter(Boolean),
          credits: null,
        },
      }
      break
    }
  } catch {
    result = null
  }
  usageCache = { file: newest.file, mtime: newest.mtime, result }
  return result
}

module.exports = { readCodexSessions, readCodexUsage }
