const { spawn } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const SCRIPT = fs.readFileSync(path.join(__dirname, 'focus.ps1'), 'utf8')
const TAIL_BYTES = 1024 * 1024
const TIMEOUT_MS = 15000

// Claude Code keeps each session's transcript at ~/.claude/projects/<working folder, every non-alphanumeric as "-">/<sessionId>.jsonl
function transcriptPath(sessionId, cwd, home = os.homedir()) {
  return path.join(home, '.claude', 'projects', String(cwd).replace(/[^a-zA-Z0-9]/g, '-'), `${sessionId}.jsonl`)
}

// The session's title as Claude Code last recorded it ("Building a Windows app"). It is also what the terminal tab shows,
// which is how a session is matched to its tab. Only the end of the file is read, and nothing but the title is kept.
function readAiTitle(sessionId, cwd, home) {
  let fd
  try {
    fd = fs.openSync(transcriptPath(sessionId, cwd, home), 'r')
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

// Runs the PowerShell helper. The script goes in on stdin and its inputs go in as environment variables, so nothing from a
// session file is ever spliced into code. The trailing blank lines make PowerShell run a final block, which it holds
// back until more input arrives.
function runHelper(env) {
  return new Promise((resolve) => {
    const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', '-'], { env: { ...process.env, ...env }, windowsHide: true })
    let out = ''
    const timer = setTimeout(() => {
      child.kill()
      resolve({ ok: false, reason: 'timeout' })
    }, TIMEOUT_MS)
    child.stdout.on('data', (chunk) => (out += chunk))
    child.on('error', () => {
      clearTimeout(timer)
      resolve({ ok: false, reason: 'failed' })
    })
    child.on('close', () => {
      clearTimeout(timer)
      const line = out.split(/\r?\n/).filter((l) => l.startsWith('{')).pop()
      try {
        resolve(JSON.parse(line))
      } catch {
        resolve({ ok: false, reason: 'failed' })
      }
    })
    child.stdin.on('error', () => {})
    child.stdin.end(`${SCRIPT}\r\n\r\n`)
  })
}

// Brings the terminal that hosts a Claude session to the front. Resolves { ok, how, reason }: how is 'title', 'folder', 'tab'
// or 'window' (the tab could not be picked); reason is 'ambiguous' or 'no-window' when it will not guess.
async function focusClaudeSession(session, { dry = false, home } = {}) {
  if (session?.agent !== 'claude' || !Number.isInteger(session.pid) || session.pid <= 0) return { ok: false, reason: 'unsupported' }
  return runHelper({
    NOTCH_PID: String(session.pid),
    NOTCH_TITLE: readAiTitle(session.id, session.cwd, home),
    NOTCH_FOLDER: path.basename(session.cwd || ''),
    NOTCH_DRY: dry ? '1' : '0',
  })
}

module.exports = { transcriptPath, readAiTitle, focusClaudeSession }
