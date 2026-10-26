const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { GRACE_MS, MAX_AGE_MS, transcriptPath, readAiTitle, trackClosed, loadClosed, saveClosed } = require('./closed')

const session = (id, extra = {}) => ({ id, name: `name-${id}`, cwd: 'C:\\work\\app', agent: 'claude', ...extra })
const deps = { hasTranscript: () => true, titleOf: (s) => `title of ${s.id}` }
const empty = () => ({ seen: new Map(), closed: [] })

test('a session that stays missing past the grace period is remembered as closed, with its title', () => {
  let s = trackClosed(empty(), [session('a')], 1000, deps)
  assert.deepStrictEqual(s.closed, [])
  s = trackClosed(s, [], 1000 + GRACE_MS - 1, deps) // gone, but only just
  assert.deepStrictEqual(s.closed, [])
  s = trackClosed(s, [], 1000 + GRACE_MS, deps)
  assert.strictEqual(s.changed, true)
  assert.deepStrictEqual(s.closed, [{ id: 'a', name: 'name-a', title: 'title of a', cwd: 'C:\\work\\app', closedAt: 1000 + GRACE_MS }])
})

test('a session that comes back (a rewritten file, or a resume) is never listed as closed', () => {
  let s = trackClosed(empty(), [session('a')], 0, deps)
  s = trackClosed(s, [], 5000, deps)
  s = trackClosed(s, [session('a')], 8000, deps)
  s = trackClosed(s, [], 8000 + GRACE_MS - 1, deps)
  assert.deepStrictEqual(s.closed, [])

  // already closed, then resumed under the same id: the entry goes away
  s = trackClosed(s, [], 8000 + GRACE_MS, deps)
  assert.strictEqual(s.closed.length, 1)
  s = trackClosed(s, [session('a')], 60_000, deps)
  assert.deepStrictEqual(s.closed, [])
})

test('a session with no saved transcript cannot be resumed, so it is not remembered', () => {
  let s = trackClosed(empty(), [session('a')], 0, { ...deps, hasTranscript: () => false })
  s = trackClosed(s, [], GRACE_MS, { ...deps, hasTranscript: () => false })
  assert.deepStrictEqual(s.closed, [])
})

test('entries expire after a day and only the newest ten are kept', () => {
  const old = { id: 'old', name: 'o', title: '', cwd: 'C:\\x', closedAt: 0 }
  let s = trackClosed({ seen: new Map(), closed: [old] }, [], MAX_AGE_MS + 1, deps)
  assert.deepStrictEqual(s.closed, [])

  let live = Array.from({ length: 14 }, (_, i) => session(`s${i}`))
  s = trackClosed(empty(), live, 0, deps)
  s = trackClosed(s, [], GRACE_MS, deps)
  assert.strictEqual(s.closed.length, 10)
})

test('reads the latest ai-title from the end of a transcript, and an empty title when there is none', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'closed-'))
  const s = session('t1', { cwd: 'C:\\work\\my app' })
  const file = transcriptPath(s.id, s.cwd, home)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, ['{"type":"ai-title","aiTitle":"Old"}', '{"type":"user"}', '{"type":"ai-title","aiTitle":"Fix \\"login\\" bug"}'].join('\n'))
  assert.strictEqual(readAiTitle(s, home), 'Fix "login" bug')
  assert.strictEqual(readAiTitle(session('missing'), home), '')
})

test('the memory survives a restart, drops expired and junk entries', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'closed-')), 'closed.json')
  const now = MAX_AGE_MS + 5_000_000
  const fresh = { id: 'a', name: 'n', title: 't', cwd: 'C:\\x', closedAt: now - 1000 }
  saveClosed(file, [fresh, { id: 'old', name: 'n', title: '', cwd: 'C:\\x', closedAt: 0 }, { nope: true }])
  assert.deepStrictEqual(loadClosed(file, now), [fresh])
  assert.deepStrictEqual(loadClosed(path.join(os.tmpdir(), 'no-such-closed.json')), [])
})
