// Saves the rate_limits Claude Code passes to the status line so Notchage can read them without calling the API.
// Prints nothing, so the status line stays empty. Never throws.
const fs = require('fs')
const os = require('os')
const path = require('path')

let raw = ''
process.stdin
  .on('data', (d) => (raw += d))
  .on('end', () => {
    try {
      const input = JSON.parse(raw)
      const dir = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude')
      const out = path.join(dir, 'notch-usage.json')
      const tmp = `${out}.tmp`
      fs.writeFileSync(tmp, JSON.stringify({ updatedAt: Date.now(), rateLimits: input.rate_limits ?? null, keys: Object.keys(input) }))
      fs.renameSync(tmp, out)
    } catch {
      // a status line must never break the session
    }
  })
