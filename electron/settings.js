const fs = require('fs')

const DEFAULTS = {
  display: 'minimized',
  position: 'center',
  followSessions: true,
  alert: 'female',
  rememberClosed: true,
  awayReminder: true,
  ringAgent: 'claude',
  agents: { claude: true, codex: true, opencode: true },
}

const CHOICES = {
  display: ['minimized', 'always', 'hover'],
  position: ['left', 'center', 'right'],
  ringAgent: ['claude', 'codex'],
  alert: ['female', 'male', 'chime', 'off'],
}

// Anything missing or invalid falls back to the default, so a hand-edited or old settings file can never break the app.
function normalize(raw) {
  const r = raw && typeof raw === 'object' ? raw : {}
  const out = { agents: {} }
  for (const key of Object.keys(CHOICES)) out[key] = CHOICES[key].includes(r[key]) ? r[key] : DEFAULTS[key]
  // Settings saved before the alert choice existed only had an on/off `sound`.
  if (!CHOICES.alert.includes(r.alert) && r.sound === false) out.alert = 'off'
  for (const key of ['followSessions', 'rememberClosed', 'awayReminder']) out[key] = typeof r[key] === 'boolean' ? r[key] : DEFAULTS[key]
  for (const id of Object.keys(DEFAULTS.agents)) {
    out.agents[id] = typeof r.agents?.[id] === 'boolean' ? r.agents[id] : DEFAULTS.agents[id]
  }
  return out
}

function loadSettings(file) {
  try {
    return normalize(JSON.parse(fs.readFileSync(file, 'utf8')))
  } catch {
    return normalize({})
  }
}

function saveSettings(file, settings) {
  try {
    fs.writeFileSync(file, JSON.stringify(settings, null, 2))
  } catch {
    // settings still apply for this run; they just will not persist
  }
}

module.exports = { DEFAULTS, normalize, loadSettings, saveSettings }
