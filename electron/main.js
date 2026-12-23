const { app, BrowserWindow, globalShortcut, ipcMain, Menu, nativeImage, powerMonitor, screen, Tray } = require('electron')
const fs = require('fs')
const path = require('path')
const { readAllSessions, sortSessions, displayName } = require('./agents')
const { trackClosed, loadClosed, saveClosed } = require('./closed')
const { openResumeTerminal } = require('./resume')
const { createStaticServer } = require('./static-server')
const { readCodexUsage } = require('./providers/codex')
const { DEFAULTS, normalize, loadSettings, saveSettings } = require('./settings')
const { startFocus, startBreak, advance } = require('./focus')
const { readToken, readPlan, readFeed, fetchUsage, backoffMs, expireWindows } = require('./usage')
const { inRect, collapsedRect, openRect, heldOver } = require('./hover')

const DEV = !!process.env.NOTCH_DEV
let port = Number(process.env.NOTCH_PORT) || 3334
const POLL_MS = 5 * 60 * 1000
const REST_POLL_MS = 10 * 60 * 1000
const MIN_REFRESH_GAP_MS = 60 * 1000
// While Claude Code's own numbers (the status line feed) are this fresh, the usage endpoint is only called at the rest pace,
// to catch use the feed never sees (Claude Desktop, claude.ai, another PC).
const FEED_FRESH_MS = 30 * 60 * 1000
// Seconds with no keyboard or mouse input before the come-back reminder.
const AWAY_S = 120
const WIDTH = 340
const HEIGHT = 520
const EDGE_MARGIN = 16
// The minimized notch ignores the mouse entirely so it never blocks tabs under it; it expands after a short rest on it.
const DWELL_MS = 350
const LEAVE_MS = 300
// After a position change the notch jumps away from the pointer; stay open this long so it can be followed.
const MOVE_GRACE_MS = 4000
// On launch with no agent running, the notch opens for this long so a new user can see the app started.
const WELCOME_MS = 8000
// Registered globally, so it overrides Ctrl+Alt+H in every other app while the notch runs.
const TOGGLE_KEY = 'Control+Alt+H'

let win
let timer
let failures = 0
let manualShown = false
let expanded = false
let capturing = false
let notchHeight = 200
// The height before the notch last shrank, while the pointer is still in the area it left (see heldOver).
let heldHeight = 0
let dwellSince = 0
let awaySince = 0
let graceUntil = 0
let tray
let hoverTimer
let polling = false
let lastAttempt = 0
let feedAt = 0
let awayNotified = false
let focusTimer
let codexAt = 0
let seenSessions = new Map()
let sessionTimer
let settings = DEFAULTS
let state = { usage: null, plan: null, error: null, updatedAt: null, sessions: [], closed: [], agentUsage: {}, settings, focus: null }

// Serve out/ over loopback so Next's absolute /_next paths resolve; file:// would break them.
// If the port is taken, fall back to any free one: otherwise launch hangs with no window and no tray.
function serveStatic() {
  const server = createStaticServer(path.join(__dirname, '..', 'out'))
  return new Promise((resolve) => {
    server.once('error', () => server.listen(0, '127.0.0.1'))
    server.once('listening', () => {
      port = server.address().port
      resolve()
    })
    server.listen(port, '127.0.0.1')
  })
}

const logFile = () => path.join(app.getPath('userData'), 'notchage.log')
function log(line) {
  try {
    fs.appendFileSync(logFile(), `${new Date().toISOString()} ${line}\n`)
  } catch {
    // logging is a convenience, never fatal
  }
}

// A crashed renderer or GPU process leaves a blank window that Electron still reports as visible. Reload it.
function recover(reason) {
  if (!win || win.isDestroyed()) return
  log(`recover: ${reason}`)
  expanded = false
  dwellSince = 0
  capturing = true
  setCapture(false)
  win.reload()
}

// Sleep, lock or a display change can drop the window below others or leave it at old coordinates.
function reassert() {
  if (!win || win.isDestroyed()) return
  positionWindow()
  win.setAlwaysOnTop(true, 'screen-saver')
  if (win.isVisible()) win.moveTop()
}

// Last good reading survives a restart, so a rate limit at launch shows greyed numbers instead of dashes.
const cacheFile = () => path.join(app.getPath('userData'), 'usage-cache.json')
const settingsFile = () => path.join(app.getPath('userData'), 'settings.json')
const closedFile = () => path.join(app.getPath('userData'), 'closed-sessions.json')

function loadCache() {
  try {
    const { usage, plan, updatedAt } = JSON.parse(fs.readFileSync(cacheFile(), 'utf8'))
    state = { ...state, usage, plan, updatedAt }
  } catch {
    // first run or unreadable cache: start empty
  }
}

function saveCache() {
  try {
    fs.writeFileSync(cacheFile(), JSON.stringify({ usage: state.usage, plan: state.plan, updatedAt: state.updatedAt }))
  } catch {
    // cache is a convenience, never fatal
  }
}

function publish(next) {
  state = { ...state, ...next }
  win?.webContents.send('state', state)
}

const feedFresh = () => Date.now() - feedAt < FEED_FRESH_MS

// Local file read, no network: Claude Code's own numbers, written by the status line tap after each reply.
function pollFeed() {
  if (!settings.agents.claude) return
  const expired = expireWindows(state.usage)
  if (expired) publish({ usage: expired })
  const feed = readFeed()
  if (!feed || feed.updatedAt === feedAt) return
  feedAt = feed.updatedAt
  failures = 0
  publish({
    // The feed has no per-model limits or credits, so those keep the endpoint's last values.
    usage: {
      ...feed.usage,
      limits: [...feed.usage.limits, ...(state.usage?.limits || []).filter((l) => l.scope)],
      credits: state.usage?.credits ?? null,
    },
    plan: readPlan(),
    error: null,
    updatedAt: feed.updatedAt,
  })
  saveCache()
}

// Codex logs its limits in each rollout file, so this is a local read too.
function pollCodexUsage() {
  if (!settings.agents.codex) {
    if (state.agentUsage.codex) publish({ agentUsage: {} })
    return
  }
  const codex = readCodexUsage()
  if (!codex || codex.updatedAt === codexAt) return
  codexAt = codex.updatedAt
  publish({ agentUsage: { ...state.agentUsage, codex: { ...codex.usage, plan: codex.plan, updatedAt: codex.updatedAt } } })
}

// Never stacks a second request on an in-flight one, never fetches twice within a minute, and never when the feed is fresh.
function refreshNow() {
  if (polling || feedFresh() || Date.now() - lastAttempt < MIN_REFRESH_GAP_MS) return
  clearTimeout(timer)
  poll()
}

function notifyDone(names) {
  win?.webContents.send('done', names)
}

// The notch widens with a come-back label until the next key press or mouse move; one reminder per idle stretch.
function checkAway() {
  // Turning the setting off while the label shows reads as "back", which clears it. No nagging during a break either,
  // nor once a timer ends: its own notice and chime already call the user back.
  const resting = !!state.focus && state.focus.phase !== 'focus'
  const idle = settings.awayReminder && !resting && powerMonitor.getSystemIdleTime() >= AWAY_S
  if (idle === awayNotified) return
  awayNotified = idle
  if (idle) {
    showNotch()
    win?.webContents.send('away')
    return
  }
  win?.webContents.send('back')
  if (settings.followSessions && liveCount() === 0 && !manualShown) hideNotch()
}

function positionWindow() {
  if (!win) return
  const d = screen.getPrimaryDisplay().bounds
  const x = settings.position === 'left' ? d.x + EDGE_MARGIN : settings.position === 'right' ? d.x + d.width - WIDTH - EDGE_MARGIN : d.x + Math.round((d.width - WIDTH) / 2)
  // setBounds, not setPosition: on a fractional DPI scale Windows can drift the window size, which shifts the centre.
  win.setBounds({ x, y: d.y, width: WIDTH, height: HEIGHT })
}

function showNotch() {
  if (!win) return
  if (win.isVisible()) return reassert()
  win.showInactive()
  reassert()
  // Numbers may be up to REST_POLL_MS old; refresh when shown, but never while backing off a failure.
  if (failures === 0 && Date.now() - (state.updatedAt || 0) > POLL_MS) refreshNow()
}

function setCapture(on) {
  if (on === capturing) return
  capturing = on
  win.setIgnoreMouseEvents(!on)
}

function expand() {
  expanded = true
  dwellSince = 0
  awaySince = 0
  win.webContents.send('expand')
}

function collapse() {
  expanded = false
  dwellSince = 0
  heldHeight = 0
  setCapture(false)
  win.webContents.send('collapse')
}

const fullRect = (b) => openRect(b, notchHeight)

// No mouse hook: sample the pointer. The window only catches the mouse while the pointer is over the visible notch,
// so the transparent rest of it never blocks anything. A short rest on the minimized pill expands it.
function watchHover() {
  if (!win?.isVisible()) return
  const now = Date.now()
  const p = screen.getCursorScreenPoint()
  const b = win.getBounds()
  if (settings.display === 'always') {
    if (!expanded) expand()
    setCapture(inRect(p, fullRect(b)))
    return
  }
  if (!expanded) {
    if (!inRect(p, collapsedRect(b))) dwellSince = 0
    else if (!dwellSince) dwellSince = now
    else if (now - dwellSince >= DWELL_MS) expand()
    return
  }
  const over = inRect(p, fullRect(b))
  const held = heldOver(p, b, notchHeight, heldHeight)
  if (!held) heldHeight = 0
  setCapture(over)
  if (over || held) awaySince = 0
  else if (!awaySince) awaySince = now
  else if (now - awaySince >= LEAVE_MS && now >= graceUntil) collapse()
}

function hideNotch() {
  if (!win?.isVisible()) return
  collapse()
  win.hide()
}

// Ctrl+Alt+H hides until the next new session starts; a hidden notch still plays done alerts, it just stays away.
// Pressing it again shows the notch and keeps it even with no sessions running.
function toggleShown() {
  if (win.isVisible()) {
    manualShown = false
    hideNotch()
  } else {
    manualShown = true
    showNotch()
  }
}

// Closed sessions and a focus timer count too: with the notch hidden there would be nothing to click or watch.
const liveCount = () => state.sessions.length + state.closed.length + (state.focus ? 1 : 0)

// The timer lives here, not in the page, so a reloaded renderer keeps counting. The page only draws it.
function setFocus(focus) {
  clearTimeout(focusTimer)
  publish({ focus })
  if (focus && focus.phase !== 'ended') focusTimer = setTimeout(checkFocus, Math.max(0, focus.endsAt - Date.now()) + 50)
  if (focus) showNotch()
  else if (settings.followSessions && liveCount() === 0 && !manualShown) hideNotch()
}

// Also run from the session poll, so a timer that ran out while the PC slept still ends.
function checkFocus() {
  const next = advance(state.focus, Date.now())
  if (next === state.focus) return
  win?.webContents.send('focus-end', next.from)
  setFocus(next)
}

// Remembers Claude sessions that disappeared, so one whose terminal was closed by accident can be resumed from the notch.
function updateClosed(sessions) {
  if (!settings.agents.claude || !settings.rememberClosed) {
    seenSessions = new Map()
    if (state.closed.length) {
      publish({ closed: [] })
      saveClosed(closedFile(), [])
    }
    return
  }
  const step = trackClosed({ seen: seenSessions, closed: state.closed }, sessions.filter((s) => s.agent === 'claude'), Date.now())
  seenSessions = step.seen
  if (step.changed) {
    const added = step.closed.length > state.closed.length
    publish({ closed: step.closed })
    saveClosed(closedFile(), step.closed)
    if (added && settings.followSessions) showNotch()
  }
}

// Local file reads only, so this polls far faster than the network usage call; only changes are pushed.
function pollSessions() {
  checkAway()
  checkFocus()
  pollFeed()
  pollCodexUsage()
  const sessions = sortSessions(readAllSessions(settings.agents))
  updateClosed(sessions)
  if (JSON.stringify(sessions) === JSON.stringify(state.sessions)) return
  // busy -> idle on the same session means the agent finished its turn; a session that just vanished is not "done".
  const wasBusy = new Set(state.sessions.filter((s) => s.status === 'busy').map((s) => s.id))
  const finished = sessions.filter((s) => s.status === 'idle' && wasBusy.has(s.id))
  // busy -> waiting: the turn paused on a permission prompt or a question. Only from busy, so a dialog the user opened stays quiet.
  const asking = sessions.filter((s) => s.status === 'waiting' && wasBusy.has(s.id))
  const known = new Set(state.sessions.map((s) => s.id))
  const started = sessions.some((s) => !known.has(s.id))
  publish({ sessions })
  // Following the terminals: a new session shows the notch, and with none left it rests out of sight.
  if (settings.followSessions) {
    if (started) showNotch()
    else if (liveCount() === 0 && !manualShown) hideNotch()
  }
  if (finished.length) {
    notifyDone(finished.map(displayName))
    if (failures === 0) refreshNow()
  }
  if (asking.length) win?.webContents.send('waiting', asking.map(displayName))
}

// On failure keep the last good numbers; the UI greys them out and shows the error.
async function poll() {
  if (polling) return
  if (!settings.agents.claude) {
    clearTimeout(timer)
    timer = setTimeout(poll, REST_POLL_MS)
    return
  }
  polling = true
  lastAttempt = Date.now()
  // Rest: with nothing running, usage barely changes, so poll rarely; it is refreshed when shown or when a session finishes.
  // A fresh feed already gives this PC's numbers live, so the endpoint is only needed at the rest pace.
  let wait = !feedFresh() && state.sessions.some((s) => s.status === 'busy') ? POLL_MS : REST_POLL_MS
  try {
    publish({ usage: await fetchUsage(readToken()), plan: readPlan(), error: null, updatedAt: Date.now() })
    saveCache()
    failures = 0
  } catch (err) {
    if (err.code === 'NO_LOGIN') {
      // Claude is not set up on this PC: show no usage and no error, and look again rarely.
      wait = REST_POLL_MS
      publish({ error: null })
    } else {
      failures += 1
      wait = backoffMs(failures, err.retryAfterMs)
      publish({ error: err.message })
    }
  }
  polling = false
  clearTimeout(timer)
  timer = setTimeout(poll, wait)
}

// Merges a partial change from the settings screen, saves it, and applies it right away.
function applySettings(partial) {
  const prev = settings
  settings = normalize({ ...prev, ...partial, agents: { ...prev.agents, ...(partial?.agents || {}) } })
  saveSettings(settingsFile(), settings)
  if (settings.position !== prev.position) graceUntil = Date.now() + MOVE_GRACE_MS
  positionWindow()
  publish({ settings })
  if (prev.display === 'always' && settings.display !== 'always') collapse()
  if (settings.agents.claude && !prev.agents.claude) refreshNow()
  pollSessions()
  if (!settings.followSessions) showNotch()
  else if (liveCount() === 0 && !manualShown) hideNotch()
}

// The only way to see the app is running, and to quit it, without opening Task Manager.
function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, '..', 'build', 'icon.png')).resize({ width: 16, height: 16 })
  tray = new Tray(icon)
  tray.setToolTip('Notchage')
  tray.setContextMenu(Menu.buildFromTemplate([{ label: 'Show or hide the notch', click: toggleShown }, { type: 'separator' }, { label: 'Quit Notchage', click: () => app.quit() }]))
  tray.on('click', toggleShown)
}

// With no agent running the notch would stay hidden and the app would look like it did nothing.
// So it opens briefly on launch. Starting an agent or using Ctrl+Alt+H takes over from there.
function welcome() {
  if (liveCount() > 0 || !settings.followSessions) return
  graceUntil = Date.now() + WELCOME_MS
  showNotch()
  expand()
  setTimeout(() => {
    if (liveCount() === 0 && !manualShown && settings.followSessions) hideNotch()
  }, WELCOME_MS)
}

function createWindow() {
  win = new BrowserWindow({
    width: WIDTH,
    height: HEIGHT,
    x: 0,
    y: 0,
    frame: false,
    transparent: true,
    hasShadow: false,
    resizable: false,
    skipTaskbar: true,
    focusable: false,
    show: false,
    alwaysOnTop: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, autoplayPolicy: 'no-user-gesture-required' },
  })
  win.setAlwaysOnTop(true, 'screen-saver')
  win.setIgnoreMouseEvents(true)
  positionWindow()
  win.loadURL(DEV ? 'http://localhost:3333/notch' : `http://127.0.0.1:${port}/notch`)
  win.webContents.on('render-process-gone', (_e, d) => recover(`renderer ${d.reason}`))
  win.on('unresponsive', () => win.webContents.forcefullyCrashRenderer())
}

if (!app.requestSingleInstanceLock()) app.quit()

// Opening Notchage again while it runs brings the notch back instead of doing nothing.
app.on('second-instance', () => {
  manualShown = true
  showNotch()
})
app.on('child-process-gone', (_e, d) => {
  if (d.type === 'GPU') recover(`gpu ${d.reason}`)
})

app.whenReady().then(async () => {
  if (!DEV) await serveStatic()
  settings = loadSettings(settingsFile())
  state = { ...state, settings, closed: settings.rememberClosed ? loadClosed(closedFile()) : [] }
  loadCache()
  createWindow()
  createTray()
  pollFeed()
  poll()
  pollSessions()
  if (!settings.followSessions) showNotch()
  // The page registers its listeners just after it loads, so wait a moment or the open request is lost.
  win.webContents.once('did-finish-load', () => setTimeout(welcome, 1000))
  sessionTimer = setInterval(pollSessions, 5000)
  hoverTimer = setInterval(watchHover, 100)
  globalShortcut.register(TOGGLE_KEY, toggleShown)
  globalShortcut.register('Control+Alt+T', () => notifyDone(['test-session-1']))
  for (const ev of ['display-added', 'display-removed', 'display-metrics-changed']) screen.on(ev, reassert)
  for (const ev of ['resume', 'unlock-screen']) powerMonitor.on(ev, reassert)
})

ipcMain.handle('get-state', () => state)

const forgetClosed = (id) => {
  publish({ closed: state.closed.filter((c) => c.id !== id) })
  saveClosed(closedFile(), state.closed)
  if (settings.followSessions && liveCount() === 0 && !manualShown) hideNotch()
}

// Resuming opens a NEW terminal in the session's folder and runs `claude --resume <id>`: nothing that is open is touched.
ipcMain.handle('resume-session', async (_e, id) => {
  const closed = state.closed.find((c) => c.id === id)
  if (!closed) return { ok: false, reason: 'unsupported' }
  const opened = await openResumeTerminal(closed)
  if (opened.ok) forgetClosed(id)
  return opened
})

ipcMain.handle('forget-session', (_e, id) => {
  forgetClosed(id)
  return { ok: true }
})
// start: a focus of `minutes` (an offered length only); break: 5 minutes off; stop: clear the timer.
ipcMain.on('focus', (_e, msg) => {
  const now = Date.now()
  if (msg?.action === 'start') {
    const focus = startFocus(msg.minutes, now)
    if (focus) setFocus(focus)
  } else if (msg?.action === 'break') setFocus(startBreak(state.focus, now))
  else if (msg?.action === 'stop') setFocus(null)
})
ipcMain.on('settings', (_e, partial) => {
  if (partial && typeof partial === 'object') applySettings(partial)
})
// The page reports how tall the visible notch is, so only that area catches the mouse.
ipcMain.on('notch-height', (_e, h) => {
  if (!Number.isFinite(h)) return
  const next = Math.max(40, Math.min(HEIGHT, Math.ceil(h)))
  if (expanded && next < notchHeight) heldHeight = Math.max(heldHeight, notchHeight)
  notchHeight = next
})

app.on('will-quit', () => {
  clearTimeout(timer)
  clearInterval(sessionTimer)
  clearInterval(hoverTimer)
  clearTimeout(focusTimer)
  globalShortcut.unregisterAll()
})
app.on('window-all-closed', () => app.quit())
