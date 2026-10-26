const fs = require('fs')
const os = require('os')
const path = require('path')

const MAX_AGE_MS = 24 * 60 * 60 * 1000
const MAX_KEPT = 10
// A session file can be briefly unreadable while Claude Code rewrites it, so a session is only treated as closed once it
// has been missing for this long.
const GRACE_MS = 12 * 1000
const TAIL_BYTES = 1024 * 1024

// Claude Code keeps each session's transcript at ~/.claude/projects/<working folder, every non-alphanumeric as "-">/<id>.jsonl
function transcriptPath(sessionId, cwd, home = os.homedir()) {
  return path.join(home, '.claude', 'projects', String(cwd).replace(/[^a-zA-Z0-9]/g, '-'), `${sessionId}.jsonl`)
}

// Only a session with a saved transcript can be resumed, so only those are remembered.
function hasTranscript(session, home) {
  try {
    return fs.statSync(transcriptPath(session.id, session.cwd, home)).size > 0
  } catch {
    return false
  }
}

// The session's title as Claude Code last recorded it ("Building a Windows app"), which is easier to recognise than
// "personal-website-75". Only the end of the file is read and only the title is kept.
function readAiTitle(session, home) {
  let fd
  try {
    fd = fs.openSync(transcriptPath(session.id, session.cwd, home), 'r')
    const size = fs.fstatSync(fd).size
    const length = Math.min(size, TAIL_BYTES)
    const buffer = Buffer.alloc(length)
    fs.readSync(fd, buffer, 0, length, size - length)
    const titles = [...buffer.toString('utf8').matchAll(/"type":"ai-title","aiTitle":"((?:[^"\\]|\\.)*)"/g)]
    return titles.length ? JSON.parse(`"${titles[titles.length - 1][1]}"`) : ''
  } catch {
    return ''
  } finally {
    if (fd !== undefined) fs.closeSync(fd)
  }
}

// One step of the memory. `seen` holds the live Claude sessions and when each was last seen; `closed` is what the notch
// offers to resume. Returns the new pair and whether `closed` changed. Pure: the file reads are passed in.
function trackClosed({ seen, closed }, live, now, { hasTranscript: has = hasTranscript, titleOf = readAiTitle } = {}) {
  const liveIds = new Set(live.map((s) => s.id))
  const nextSeen = new Map(seen)
  for (const s of live) nextSeen.set(s.id, { session: s, lastSeen: now })

  let nextClosed = closed.filter((c) => !liveIds.has(c.id) && now - c.closedAt <= MAX_AGE_MS)
  for (const [id, { session, lastSeen }] of seen) {
    if (liveIds.has(id) || now - lastSeen < GRACE_MS) continue
    nextSeen.delete(id)
    if (nextClosed.some((c) => c.id === id) || !has(session)) continue
    nextClosed.push({ id, name: session.name, title: titleOf(session) || '', cwd: session.cwd, closedAt: now })
  }
  nextClosed = nextClosed.sort((a, b) => b.closedAt - a.closedAt).slice(0, MAX_KEPT)

  const changed = nextClosed.length !== closed.length || nextClosed.some((c, i) => c.id !== closed[i]?.id)
  return { seen: nextSeen, closed: nextClosed, changed }
}

function loadClosed(file, now = Date.now()) {
  try {
    const list = JSON.parse(fs.readFileSync(file, 'utf8'))
    return list.filter((c) => c && typeof c.id === 'string' && typeof c.cwd === 'string' && Number.isFinite(c.closedAt) && now - c.closedAt <= MAX_AGE_MS).slice(0, MAX_KEPT)
  } catch {
    return []
  }
}

function saveClosed(file, closed) {
  try {
    fs.writeFileSync(file, JSON.stringify(closed))
  } catch {
    // the memory is a convenience; losing it is not fatal
  }
}

module.exports = { MAX_AGE_MS, GRACE_MS, transcriptPath, hasTranscript, readAiTitle, trackClosed, loadClosed, saveClosed }
