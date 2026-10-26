const test = require('node:test')
const assert = require('node:assert')
const { DEFAULTS, normalize } = require('./settings')

test('empty or junk input gives the defaults', () => {
  assert.deepStrictEqual(normalize(undefined), DEFAULTS)
  assert.deepStrictEqual(normalize('nope'), DEFAULTS)
  assert.deepStrictEqual(normalize({}), DEFAULTS)
})

test('invalid values fall back per field and valid ones are kept', () => {
  const s = normalize({ display: 'sideways', position: 'right', sound: 'yes', followSessions: false, agents: { codex: false, claude: 'x' } })
  assert.strictEqual(s.display, 'minimized')
  assert.strictEqual(s.position, 'right')
  assert.strictEqual(s.sound, true)
  assert.strictEqual(s.followSessions, false)
  assert.deepStrictEqual(s.agents, { claude: true, codex: false, opencode: true })
})
