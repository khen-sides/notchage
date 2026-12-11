const test = require('node:test')
const assert = require('node:assert')
const { normalize, backoffMs, expireWindows } = require('./usage')

test('normalize prefers limits', () => {
  const r = normalize({
    limits: [{ kind: 'session', percent: 13, resets_at: 'a' }, { kind: 'weekly_all', percent: 57, resets_at: 'b' }],
    five_hour: { utilization: 99, resets_at: 'x' },
  })
  assert.deepStrictEqual(r.session, { percent: 13, resetsAt: 'a' })
  assert.deepStrictEqual(r.weekly, { percent: 57, resetsAt: 'b' })
})

test('normalize keeps every limit and reads credits', () => {
  const r = normalize({
    limits: [{ kind: 'weekly_opus', percent: 40, resets_at: 'c', severity: 'warning', scope: 'opus' }],
    spend: { enabled: true, used: { amount_minor: 1250, exponent: 2, currency: 'USD' }, limit: { amount_minor: 5000, exponent: 2 } },
  })
  assert.deepStrictEqual(r.limits, [{ kind: 'weekly_opus', percent: 40, resetsAt: 'c', severity: 'warning', scope: 'opus' }])
  assert.deepStrictEqual(r.credits, { enabled: true, reason: null, used: 12.5, limit: 50, currency: 'USD' })
})

test('normalize falls back to five_hour/seven_day', () => {
  const r = normalize({ limits: [], five_hour: { utilization: 5, resets_at: 'x' }, seven_day: { utilization: 6, resets_at: 'y' } })
  assert.strictEqual(r.session.percent, 5)
  assert.strictEqual(r.weekly.percent, 6)
})

test('normalize returns null for a missing window', () => {
  const r = normalize({})
  assert.strictEqual(r.session, null)
  assert.strictEqual(r.weekly, null)
  assert.deepStrictEqual(r.limits, [])
  assert.strictEqual(r.credits, null)
})

test('feed turns Claude Code rate_limits into usage and drops expired windows', () => {
  const fs = require('fs')
  const os = require('os')
  const path = require('path')
  const { readFeed } = require('./usage')
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'feed-')), 'notch-usage.json')
  const now = 1_000_000_000_000
  const write = (rateLimits) => fs.writeFileSync(file, JSON.stringify({ updatedAt: now - 1000, rateLimits }))

  write({ five_hour: { used_percentage: 23, resets_at: now / 1000 + 600 }, seven_day: { used_percentage: 58, resets_at: now / 1000 - 5 } })
  const r = readFeed(file, now)
  assert.strictEqual(r.usage.session.percent, 23)
  assert.strictEqual(r.usage.weekly, null)
  assert.deepStrictEqual(r.usage.limits.map((l) => l.kind), ['session'])
  assert.strictEqual(r.updatedAt, now - 1000)

  write(null)
  assert.strictEqual(readFeed(file, now), null)
  assert.strictEqual(readFeed(path.join(os.tmpdir(), 'no-such-feed.json'), now), null)
})

test('readToken: no login file or no token is NO_LOGIN, an expired token is a real error', () => {
  const fs = require('fs')
  const os = require('os')
  const path = require('path')
  const { readToken } = require('./usage')
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cred-'))
  let n = 0
  const write = (o) => {
    n += 1
    const file = path.join(dir, `c${n}.json`)
    fs.writeFileSync(file, JSON.stringify(o))
    return file
  }
  const attempt = (file) => {
    try {
      return { token: readToken(file) }
    } catch (e) {
      return { error: e }
    }
  }

  assert.strictEqual(attempt(path.join(dir, 'missing.json')).error.code, 'NO_LOGIN')
  assert.strictEqual(attempt(write({})).error.code, 'NO_LOGIN')
  assert.strictEqual(attempt(write({ claudeAiOauth: { accessToken: 't', expiresAt: Date.now() + 60000 } })).token, 't')
  const expired = attempt(write({ claudeAiOauth: { accessToken: 't', expiresAt: 1 } })).error
  assert.strictEqual(expired.code, undefined)
  assert.match(expired.message, /expired/)
})

test('backoff doubles, caps at 15 min, honours Retry-After', () => {
  assert.strictEqual(backoffMs(0), 60000)
  assert.strictEqual(backoffMs(2), 240000)
  assert.strictEqual(backoffMs(10), 900000)
  assert.strictEqual(backoffMs(0, 3600000), 3600000)
})

test('expireWindows zeroes windows past their reset and leaves live ones alone', () => {
  const now = Date.parse('2026-12-11T12:00:00Z')
  const past = '2026-12-11T11:00:00Z'
  const future = '2026-12-11T15:00:00Z'
  const usage = {
    session: { percent: 80, resetsAt: past },
    weekly: { percent: 40, resetsAt: future },
    limits: [{ kind: 'weekly_opus', percent: 90, resetsAt: past, severity: 'warning', scope: 'opus' }],
    credits: null,
  }
  const out = expireWindows(usage, now)
  assert.equal(out.session.percent, 0)
  assert.equal(out.weekly, usage.weekly)
  assert.deepEqual(out.limits[0], { kind: 'weekly_opus', percent: 0, resetsAt: past, severity: 'normal', scope: 'opus' })
  assert.equal(expireWindows(out, now), null)
  assert.equal(expireWindows(null, now), null)
})
