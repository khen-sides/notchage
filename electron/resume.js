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

// Linux has no single "default terminal" command, so try the common ones in order; the first that exists wins.
// `exec $SHELL` keeps the window open after claude exits, like -NoExit does on Windows.
const LINUX_TERMINALS = [
  ['x-terminal-emulator', '-e'],
  ['gnome-terminal', '--'],
  ['konsole', '-e'],
  ['xfce4-terminal', '-x'],
  ['xterm', '-e'],
]

function openLinuxTerminal(session, spawnFn, terminals = LINUX_TERMINALS) {
  const [[bin, flag], ...rest] = terminals
  return new Promise((resolve) => {
    const child = spawnFn(bin, [flag, 'sh', '-c', `claude --resume ${session.id}; exec "\${SHELL:-sh}"`], { cwd: session.cwd, detached: true, stdio: 'ignore' })
    child.once('error', () => resolve(rest.length ? openLinuxTerminal(session, spawnFn, rest) : { ok: false, reason: 'failed' }))
    child.once('spawn', () => {
      child.unref?.()
      resolve({ ok: true })
    })
  })
}

function openResumeTerminal(session, { spawnFn = spawn, hasWt = () => fs.existsSync(WT_PATH), platform = process.platform } = {}) {
  const ready = checkResumable(session)
  if (!ready.ok) return Promise.resolve(ready)
  if (platform === 'linux') return openLinuxTerminal(session, spawnFn)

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
