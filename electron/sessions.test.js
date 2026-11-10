const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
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

test('missing directory gives an empty list', () => {
  assert.deepStrictEqual(readSessions(path.join(os.tmpdir(), 'nope-notch-xyz')), [])
})
