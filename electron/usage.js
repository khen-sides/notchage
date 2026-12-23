const fs = require('fs')
const os = require('os')
const path = require('path')

const ENDPOINT = 'https://api.anthropic.com/api/oauth/usage'
const CREDENTIALS = path.join(os.homedir(), '.claude', '.credentials.json')

// No login file is not a fault: someone who only uses Codex, or has not installed Claude Code, has none.
// The caller treats code NO_LOGIN as "nothing to show" rather than an error.
function noLogin() {
  return Object.assign(new Error('No Claude login found. Run `claude` once to sign in.'), { code: 'NO_LOGIN' })
}

// Read-only: only the Claude CLI writes this file, so an expired token is reported, never refreshed here.
function readToken(file = CREDENTIALS) {
  let o
  try {
    o = JSON.parse(fs.readFileSync(file, 'utf8')).claudeAiOauth
  } catch {
    throw noLogin()
  }
  if (!o?.accessToken) throw noLogin()
  if (o.expiresAt && o.expiresAt < Date.now()) throw new Error('Your Claude sign-in expired. Open Claude Code once to refresh it.')
  return o.accessToken
}

function pick(limits, kinds, fallback) {
  const l = limits?.find((x) => kinds.includes(x.kind))
  if (l) return { percent: l.percent, resetsAt: l.resets_at }
  if (fallback && typeof fallback.utilization === 'number') {
    return { percent: fallback.utilization, resetsAt: fallback.resets_at }
  }
  return null
}

// shortcut: only a spend limit shaped like { amount_minor, exponent } is understood, any other shape is left out.
function money(m) {
  return m && typeof m.amount_minor === 'number' ? m.amount_minor / 10 ** (m.exponent ?? 2) : null
}

// A window that just rolled over disappears from `limits`, so five_hour/seven_day are the fallback.
function normalize(body) {
  const spend = body.spend
  return {
    session: pick(body.limits, ['session', 'five_hour'], body.five_hour),
    weekly: pick(body.limits, ['weekly_all', 'seven_day'], body.seven_day),
    limits: (body.limits || []).map((l) => ({
      kind: l.kind,
      percent: l.percent,
      resetsAt: l.resets_at,
      severity: l.severity || 'normal',
      scope: l.scope || null,
    })),
    credits: spend
      ? {
          enabled: !!spend.enabled,
          reason: spend.disabled_reason || null,
          used: money(spend.used),
          limit: money(spend.limit),
          currency: spend.used?.currency || 'USD',
        }
      : null,
  }
}

const FEED = path.join(os.homedir(), '.claude', 'notch-usage.json')

function feedWindow(w, now) {
  if (!w || typeof w.used_percentage !== 'number' || !w.resets_at || w.resets_at * 1000 <= now) return null
  return { percent: w.used_percentage, resetsAt: new Date(w.resets_at * 1000).toISOString() }
}

// The status line tap writes Claude Code's own rate_limits here, so reading it costs no API call.
// A window whose reset time has passed is dropped, as Claude Code does.
function readFeed(file = FEED, now = Date.now()) {
  try {
    const { updatedAt, rateLimits } = JSON.parse(fs.readFileSync(file, 'utf8'))
    const session = feedWindow(rateLimits?.five_hour, now)
    const weekly = feedWindow(rateLimits?.seven_day, now)
    if (!updatedAt || (!session && !weekly)) return null
    const limits = [
      session && { kind: 'session', ...session, severity: 'normal', scope: null },
      weekly && { kind: 'weekly_all', ...weekly, severity: 'normal', scope: null },
    ].filter(Boolean)
    return { updatedAt, usage: { session, weekly, limits, credits: null } }
  } catch {
    return null
  }
}

function readPlan(file = CREDENTIALS) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')).claudeAiOauth?.subscriptionType || null
  } catch {
    return null
  }
}

async function fetchUsage(token) {
  const res = await fetch(ENDPOINT, {
    headers: { Authorization: `Bearer ${token}`, 'anthropic-beta': 'oauth-2025-04-20' },
    signal: AbortSignal.timeout(15000),
  })
  if (res.status === 429) {
    const retry = Number(res.headers.get('retry-after')) || 0
    const err = new Error('Claude is not answering usage checks right now. Trying again soon.')
    // The endpoint often answers 429 with Retry-After 0, so a floor stops the app hammering a limit that is still active.
    err.retryAfterMs = Math.max(retry * 1000, 5 * 60000)
    throw err
  }
  if (!res.ok) throw new Error(`Could not check usage (error ${res.status}). Trying again soon.`)
  return normalize(await res.json())
}

// 60 s * 2^n, capped at 15 min; Retry-After may only raise it.
function backoffMs(failures, retryAfterMs = 0) {
  return Math.max(Math.min(60000 * 2 ** failures, 15 * 60000), retryAfterMs)
}

// A window past its reset time has no use in it yet, so it reads 0% until the next reading arrives.
// Returns null when nothing expired, so the caller only publishes real changes.
function expireWindows(usage, now = Date.now()) {
  if (!usage) return null
  const reset = (w) =>
    w && w.percent > 0 && w.resetsAt && new Date(w.resetsAt).getTime() <= now ? { ...w, percent: 0, severity: 'normal' } : w
  const limits = usage.limits || []
  const next = { ...usage, session: reset(usage.session), weekly: reset(usage.weekly), limits: limits.map(reset) }
  const changed = next.session !== usage.session || next.weekly !== usage.weekly || next.limits.some((l, i) => l !== limits[i])
  return changed ? next : null
}

module.exports = { readToken, readPlan, readFeed, normalize, fetchUsage, backoffMs, expireWindows }
