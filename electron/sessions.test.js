const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { transcriptPath } = require('./closed')
const { readSessions } = require('./sessions')

function setup(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'notch-'))
  for (const [name, body] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), body)
  return dir
}

test('drops dead pids, ignores .key files and bad json, sorts busy first', () => {
  const dir = setup({
    '1.json': JSON.stringify({ pid: 1, name: 'idle-new', status: 'idle', updatedAt: 300 }),
    '2.json': JSON.stringify({ pid: 2, name: 'busy-old', status: 'busy', updatedAt: 100 }),
    '3.json': JSON.stringify({ pid: 3, name: 'dead', status: 'busy', updatedAt: 999 }),
    '4.json': '{ half written',
    '1.abc.key': 'SECRET',
  })
  const r = readSessions(dir, (pid) => pid !== 3)
  assert.deepStrictEqual(r.map((s) => s.name), ['busy-old', 'idle-new'])
})

test('a session paused on a permission prompt is waiting, not idle, and sorts first', () => {
  const dir = setup({
    '1.json': JSON.stringify({ pid: 1, name: 'busy', status: 'busy', updatedAt: 300 }),
    '2.json': JSON.stringify({ pid: 2, name: 'asking', status: 'waiting', waitingFor: 'approve Bash', updatedAt: 100 }),
  })
  const r = readSessions(dir, () => true)
  assert.deepStrictEqual(r.map((s) => [s.name, s.status, s.waitingFor]), [['asking', 'waiting', 'approve Bash'], ['busy', 'busy', '']])
})

test('an idle session is busy while a background subagent runs', () => {
  const now = Date.now()
  const running = { requestShape: 'background' }
  const statusWith = (meta, { status = 'idle', activeAt = now, startedAt = now - 3600_000 } = {}) => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), 'notch-home-'))
    const sub = path.join(transcriptPath('s1', 'C:\\work\\api', home).replace('.jsonl', ''), 'subagents')
    fs.mkdirSync(sub, { recursive: true })
    fs.writeFileSync(path.join(sub, 'agent-a.meta.json'), typeof meta === 'string' ? meta : JSON.stringify(meta))
    fs.writeFileSync(path.join(sub, 'agent-a.jsonl'), '')
    fs.utimesSync(path.join(sub, 'agent-a.jsonl'), activeAt / 1000, activeAt / 1000)
    const dir = setup({ '1.json': JSON.stringify({ pid: 1, sessionId: 's1', cwd: 'C:\\work\\api', status, startedAt }) })
    return readSessions(dir, () => true, home).map((s) => s.status)
  }
  assert.deepStrictEqual(statusWith(running), ['busy'])
  assert.deepStrictEqual(statusWith({ ...running, finished: true }), ['idle'])
  assert.deepStrictEqual(statusWith(running, { status: 'waiting' }), ['waiting'])
  // cut off when an earlier process of this session ended
  assert.deepStrictEqual(statusWith(running, { activeAt: now - 60_000, startedAt: now - 30_000 }), ['idle'])
  // silent too long
  assert.deepStrictEqual(statusWith(running, { activeAt: now - 20 * 60_000 }), ['idle'])
  // an older Claude Code, which never marks a subagent finished
  assert.deepStrictEqual(statusWith({ agentType: 'Explore' }), ['idle'])
  assert.deepStrictEqual(statusWith('{ half written'), ['idle'])
})

test('missing directory gives an empty list', () => {
  assert.deepStrictEqual(readSessions(path.join(os.tmpdir(), 'nope-notch-xyz')), [])
})
