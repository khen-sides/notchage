const { spawn } = require('child_process')
const fs = require('fs')
const path = require('path')

const SESSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Opens a NEW terminal running `claude --resume <id>` in the session's own folder. Nothing that is already open is touched.
// `start` makes Windows open the console in the user's default terminal (Windows Terminal on current Windows). Claude Code
// finds a session by the folder it was started in, so the folder matters. The id is a UUID checked above and the folder
// is passed as the working directory, so neither is ever spliced into a command a shell could misread.
// Checked before anything is ended, so a session that cannot be resumed is never ended for nothing.
function checkResumable(session) {
  if (!session || !SESSION_ID.test(session.id)) return { ok: false, reason: 'unsupported' }
  let isFolder = false
  try {
    isFolder = fs.statSync(session.cwd).isDirectory()
  } catch {
    // missing folder, handled below
  }
  return isFolder ? { ok: true } : { ok: false, reason: 'folder-missing' }
}

// Windows Terminal hosts the shell itself, so its parent stays alive and the notch recognises the session's terminal. A shell
// opened by plain `start` has a parent (cmd.exe) that exits at once, which looks exactly like a closed terminal.
const WT_PATH = path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WindowsApps', 'wt.exe')

function openResumeTerminal(session, { spawnFn = spawn, hasWt = () => fs.existsSync(WT_PATH) } = {}) {
  const ready = checkResumable(session)
  if (!ready.ok) return Promise.resolve(ready)

  return new Promise((resolve) => {
    const child = spawnFn('cmd.exe', ['/d', '/s', '/c', `start "" ${hasWt() ? 'wt.exe -d . ' : ''}powershell.exe -NoExit -Command "claude --resume ${session.id}"`], {
      cwd: session.cwd,
      windowsHide: true,
      windowsVerbatimArguments: true,
      stdio: 'ignore',
    })
    child.once('error', () => resolve({ ok: false, reason: 'failed' }))
    child.once('exit', (code) => resolve(code === 0 ? { ok: true } : { ok: false, reason: 'failed' }))
  })
}

module.exports = { SESSION_ID, checkResumable, openResumeTerminal }
