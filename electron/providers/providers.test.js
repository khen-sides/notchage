const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { DatabaseSync } = require('node:sqlite')
const { readCodexSessions, readCodexUsage } = require('./codex')
const { readOpenCodeSessions } = require('./opencode')

const NOW = new Date('2026-10-26T06:00:00Z').getTime()

function codexRoot(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'codex-'))
  const dir = path.join(root, '2026', '10', '26')
  fs.mkdirSync(dir, { recursive: true })
  for (const [name, { lines, mtime }] of Object.entries(files)) {
    const file = path.join(dir, name)
    fs.writeFileSync(file, lines.map((l) => JSON.stringify(l)).join('\n') + '\n')
    fs.utimesSync(file, mtime / 1000, mtime / 1000)
  }
  return root
}

test('codex: recent rollouts become sessions, working only if just written', () => {
  const root = codexRoot({
    'rollout-a.jsonl': { lines: [{ type: 'session_meta', payload: { id: 'a1', cwd: 'C:/work/api' } }], mtime: NOW - 5000 },
    'rollout-b.jsonl': { lines: [{ type: 'session_meta', payload: { id: 'b1', cwd: 'C:/work/web' } }], mtime: NOW - 10 * 60000 },
    'rollout-old.jsonl': { lines: [{ type: 'session_meta', payload: { id: 'o1', cwd: 'C:/work/old' } }], mtime: NOW - 3 * 3600000 },
  })
  const s = readCodexSessions(root, NOW)
  assert.deepStrictEqual(s.map((x) => [x.name, x.status, x.agent]), [['api', 'busy', 'codex'], ['web', 'idle', 'codex']])
})

test('codex: usage comes from the newest rate_limits line, expired windows dropped', () => {
  const root = codexRoot({
    'rollout-a.jsonl': {
      lines: [
        { type: 'session_meta', payload: { cwd: 'C:/x' } },
        { timestamp: '2026-10-26T05:59:00Z', type: 'event_msg', payload: { type: 'token_count', rate_limits: { primary: { used_percent: 40, resets_at: NOW / 1000 + 600 }, secondary: { used_percent: 10, resets_at: NOW / 1000 - 5 }, plan_type: 'plus' } } },
      ],
      mtime: NOW - 1000,
    },
  })
  const u = readCodexUsage(root, NOW)
  assert.strictEqual(u.usage.session.percent, 40)
  assert.strictEqual(u.usage.weekly, null)
  assert.strictEqual(u.plan, 'plus')
})

test('codex: nothing installed gives no sessions and no usage', () => {
  const empty = path.join(os.tmpdir(), 'no-codex-here-xyz')
  assert.deepStrictEqual(readCodexSessions(empty, NOW), [])
  assert.strictEqual(readCodexUsage(empty, NOW), null)
})

test('opencode: reads recent unarchived sessions from the database', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'oc-')), 'opencode.db')
  const db = new DatabaseSync(file)
  db.exec('create table session (id text, title text, directory text, time_updated integer, time_archived integer)')
  const ins = db.prepare('insert into session values (?, ?, ?, ?, ?)')
  ins.run('s1', 'Fix login', 'C:/work/app', NOW - 30000, null)
  ins.run('s2', 'Old chat', 'C:/work/app', NOW - 3 * 3600000, null)
  ins.run('s3', 'Archived', 'C:/work/app', NOW - 1000, NOW)
  db.close()
  const s = readOpenCodeSessions(file, NOW)
  assert.deepStrictEqual(s.map((x) => [x.name, x.status, x.agent]), [['Fix login', 'busy', 'opencode']])
})

test('opencode: a missing database gives an empty list', () => {
  assert.deepStrictEqual(readOpenCodeSessions(path.join(os.tmpdir(), 'no-oc-xyz', 'opencode.db'), NOW), [])
})
